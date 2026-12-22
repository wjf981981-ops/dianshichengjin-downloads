function __fsd103562(Lup,__this,__args){var __fsL103561={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc103571,__fsc103572,__fsc103573];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103561);if(__o&&__o.__r)return __o.v}}
function __fsc103574(__fsL103561){
if(!__fsL103561.b._pendingRefundKey)__fsL103561.b._pendingRefundKey=__fsL103561.b.id+"-R"+Date.now().toString(36)
   +Math.random().toString(36).slice(2,7);
flushSave();
toast("正在真支付原路退款 "+money(__fsL103561.calc.refundChannel)
   +((__fsL103561.calc.refundBal||0)>0?"，退会员余额 "+money(__fsL103561.calc.refundBal):"")
   +((__fsL103561.calc.refundDeposit||0)>0?"，退押金 "+money(__fsL103561.calc.refundDeposit):"")
   +"…");
refundBillReal(__fsL103561.b,__fsL103561.calc.refundChannel,"退单",__fsL103561.b._pendingRefundKey)
   .then(function(){__fsL103561.b._refundPending=false;
    if(!__fsL103561.sel)__fsL103561.b.refunded=true;__fsL103561.doApply()})
   .catch(function(e){__fsL103561.b._voiding=false;
    if(e&&e.pending){__fsL103561.b._refundPending=true;save();
     toast("退款待确认，没退单："+(e.message||e)
      +"。稍后再点退单用同一退款单号查确认，不要现金另退")}
    else toast("退款失败，没退单："+(e.message||e))});
}
function __fsc103576(__fsL103561){
__fsL103561.doApply()
}
function __fsc103578(__fsL103561){
if(!__fsL103561.b){toast("账单不存在");return {__r:1,v:undefined};}
if(__fsL103561.b._voiding||__fsL103561.b._refunding){toast("这单正在退款，别重复点");return {__r:1,v:undefined};}
if(__fsL103561.b.voided){toast("这单已退单，不能重复退");return {__r:1,v:undefined};}
}
function __fsc103579(__fsL103561){
if(__fsL103561.sel){ /* 归一化: 合并同行/钳数量/剔已退行, 函数层防绕过界面重复退 */
  __fsL103561._selMap=({});__fsL103561._selOut=([]);
  __fsL103561.sel.forEach(function(x){var it=(__fsL103561.b.items||[])[x.idx];
   if(!it||it.status==="returned"||isGiftItem(it))return;
   var q=Math.max(0,Math.min(it.qty,parseInt(x.qty,10)||0));
   if(q<=0)return;
   if(__fsL103561._selMap[x.idx])__fsL103561._selMap[x.idx].qty=Math.min(it.qty,__fsL103561._selMap[x.idx].qty+q);
   else{__fsL103561._selMap[x.idx]={idx:x.idx,qty:q};__fsL103561._selOut.push(__fsL103561._selMap[x.idx])}});
  __fsL103561.sel=__fsL103561._selOut;
  if(!__fsL103561.sel.length){toast("所选菜品已退过，不能重复退");return {__r:1,v:undefined};}}
if(isDayLocked(billBizDate(__fsL103561.b))&&!isBossRole()){
  toast(billBizDate(__fsL103561.b)+" 已日结锁定，退单改账要老板权限");return {__r:1,v:undefined};}
}
function __fsc103580(__fsL103561){
if(!__fsL103561.b._voidSupAuthed){
  __fsL103561._vc=(billVoidRefundCalc(__fsL103561.b,__fsL103561.sel));
  __fsL103561._vAmt=(Math.round((__fsL103561._vc.refund+(__fsL103561._vc.creditCut||0))*100)/100);
  __fsL103561._vMsg=(limitCheck("retAmt",__fsL103561._vAmt,"退单"));
  if(__fsL103561._vMsg){supAuthModal("退单超限",__fsL103561._vMsg+"。本单退 "+money(__fsL103561._vAmt),
    function(){authLog("退单超限",__fsL103561.b.id+" 退 "+money(__fsL103561._vAmt));
     __fsL103561.b._voidSupAuthed=true;applyBillVoid(__fsL103561.b,__fsL103561.sel,__fsL103561.after)});return {__r:1,v:undefined};}}
__fsL103561.calc=(billVoidRefundCalc(__fsL103561.b,__fsL103561.sel));__fsL103561.refund=(__fsL103561.calc.refund);
__fsL103561.retItems=(__fsL103561.sel?__fsL103561.sel.map(function(x){var it=__fsL103561.b.items[x.idx];
   return Object.assign({},it,{qty:x.qty,status:"sent",_idx:x.idx})})
  :(__fsL103561.b.items||[]).filter(function(i){
   return i.status!=="returned"&&!isGiftItem(i)})
   .map(function(it){return Object.assign({},it,{status:"sent"})}));
__fsL103561.doApply=(function (){return __fsd103562(__fsL103561,this,arguments)});
__fsL103561.b._voiding=true;
__fsL103561._doApply0=(__fsL103561.doApply);
__fsL103561.doApply=function(){try{__fsL103561._doApply0()}finally{__fsL103561.b._voiding=false;delete __fsL103561.b._pendingRefundKey}};
}
function __fsc103581(__fsL103561){
if(__fsL103561.b.payTradeNo&&!__fsL103561.b.refunded&&(__fsL103561.calc.refundChannel||0)>0){var __fso103575=__fsc103574(__fsL103561);if(__fso103575&&(__fso103575.__r||__fso103575.__b||__fso103575.__c))return __fso103575;}else{var __fso103577=__fsc103576(__fsL103561);if(__fso103577&&(__fso103577.__r||__fso103577.__b||__fso103577.__c))return __fso103577;}
}
function applyBillVoid(b,sel,after){var __fsL103561={__this:this,__args:arguments};__fsL103561.b=b;__fsL103561.sel=sel;__fsL103561.after=after;var __hs=[__fsc103578,__fsc103579,__fsc103580,__fsc103581];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103561);if(__o&&__o.__r)return __o.v}}
/* ---------- 挂单 ---------- */
function __fsc4198(L){
L.back=(isRetailMode()?'<button class="btn" data-act="go" data-v="fast">← 返回零售</button>'
  :'<button class="btn" data-act="go" data-v="biz">← 返回桌台</button>');
L.h=('<div class="row" style="margin-bottom:12px">'+L.back+'<b style="font-size:16px">挂单 / 取单</b></div>');
if(!S.holds.length)return {__r:1,v:(L.h+'<div class="card">暂无挂单</div>')}
return {__r:1,v:(L.h+'<div class="cols">'+S.holds.map(function(hd){
  return '<div class="card"><b>'+esc(hd.label)+'</b> <span class="muted">'+hd.time+" 挂单 · "+hd.items.length+' '+(MODE_UNIT[bizModeName()]||"道")+'</span>'
   +'<div class="muted" style="margin:8px 0">'+hd.items.map(function(i){return esc(i.name)+"x"+i.qty}).join("、")+"</div>"
   +'<div class="money" style="font-size:19px">'+money(orderTotal(hd.items))+"</div>"
   +'<div class="row" style="margin-top:10px"><button class="btn pri grow" data-act="hold-resume" data-id="'+hd.id+'">取单继续</button>'
   +'<button class="btn grow" data-act="hold-checkout" data-id="'+hd.id+'">直接结账</button>'
   +'<button class="btn grow" data-act="hold-del" data-id="'+hd.id+'">删挂单</button></div></div>'}).join("")+"</div>")}
}
function vHolds(){var L={__this:this,__args:arguments};var __hs=[__fsc4198];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}

/* ---------- 老板AI管家：经营分析 + 试用/付费解锁 ---------- */
var anaRange=7;
var MODULE_VIEWS={boss:"老板AI管家"};
ALL_MODULES.forEach(function(m){MODULE_VIEWS[m[0]]=m[1]});
function currentStore(){
 return S.storeAccounts.filter(function(x){return x.id===S.currentStoreId})[0]||S.storeAccounts[0]}
/* ---------- 离线授权：签名授权码 + 防改日期 ----------
   授权码 DSCJ1.<内容>.<签名>：内容含商户号/到期日/宽限天数，ECDSA P-256 签名，
   本机只内置公钥验签，改到期日或商户号签名立刻失效；私钥只在服务商发码工具里，不进系统。
   防改日期：记住见过的最大时间（本机数据+独立存储+账单日期取最大），
   电脑日期往回拨，有效日期不跟着退；开机期间用单调时钟累计，改表也停不下来。
   已有门店无授权码=旧方式（不突然锁店）；新开门店 licRequired，无码/码无效/到期=锁定，
   登录只能停首页，输新授权码激活后恢复。 */
var LIC_PUB_X="MM0RlKFOJ9lLbLotxxdhXhf4XIn7DcV3jKy52sYoKIw",LIC_PUB_Y="Ae5niui6P6TgWXgpPQp1uS4Jr8SUJ_x-DR38dIqo_Lk";
function licB64uBytes(s){s=String(s||"").replace(/-/g,"+").replace(/_/g,"/");
 while(s.length%4)s+="=";var bin;try{bin=atob(s)}catch(e){return null}
 var out=new Uint8Array(bin.length);
 for(var i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out}
function licSha256(bytes){
 var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
 0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
 0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
 0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
 0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
 0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
 0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
 0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
 var l=bytes.length,total=((l+9+63)>>6)<<6,msg=new Uint8Array(total);
 msg.set(bytes);msg[l]=0x80;
 var bitLen=l*8;msg[total-4]=(bitLen>>>24)&255;msg[total-3]=(bitLen>>>16)&255;
 msg[total-2]=(bitLen>>>8)&255;msg[total-1]=bitLen&255;
 var w=new Uint32Array(64),rr=function(x,n){return (x>>>n)|(x<<(32-n))};
 for(var off=0;off<total;off+=64){
  for(var i=0;i<16;i++)w[i]=(msg[off+i*4]<<24)|(msg[off+i*4+1]<<16)|(msg[off+i*4+2]<<8)|msg[off+i*4+3];
  for(var i2=16;i2<64;i2++){var x=w[i2-15],y=w[i2-2];
   w[i2]=(w[i2-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i2-7]+(rr(y,17)^rr(y,19)^(y>>>10)))>>>0}
  var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
  for(var j=0;j<64;j++){
   var t1=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[j]+w[j])>>>0;
   var t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))>>>0;
   h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0}
  H[0]=(H[0]+a)>>>0;H[1]=(H[1]+b)>>>0;H[2]=(H[2]+c)>>>0;H[3]=(H[3]+d)>>>0;
  H[4]=(H[4]+e)>>>0;H[5]=(H[5]+f)>>>0;H[6]=(H[6]+g)>>>0;H[7]=(H[7]+h)>>>0}
 var out=new Uint8Array(32);
 for(var k=0;k<8;k++){out[k*4]=(H[k]>>>24)&255;out[k*4+1]=(H[k]>>>16)&255;
  out[k*4+2]=(H[k]>>>8)&255;out[k*4+3]=H[k]&255}
 return out}
function licBytesBig(bytes){var v=0n;
 for(var i=0;i<bytes.length;i++)v=(v<<8n)|BigInt(bytes[i]);return v}
var LIC_P=(1n<<256n)-(1n<<224n)+(1n<<192n)+(1n<<96n)-1n;
var LIC_N=0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551n;
var LIC_GX=0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296n;
var LIC_GY=0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5n;
function licMod(a,m){a%=m;return a<0n?a+m:a}
function licPowMod(a,e,m){var r=1n;a=licMod(a,m);
 while(e>0n){if(e&1n)r=(r*a)%m;a=(a*a)%m;e>>=1n}return r}
function licJacDouble(P){var X=P[0],Y=P[1],Z=P[2];
 if(Y===0n||Z===0n)return[0n,1n,0n];
 var A=(X*X)%LIC_P,B=(Y*Y)%LIC_P,C=(B*B)%LIC_P;
 var D=(2n*(((X+B)*(X+B)-A-C)%LIC_P))%LIC_P;
 var ZZ=(Z*Z)%LIC_P,E=licMod(3n*licMod(X-ZZ,LIC_P)*licMod(X+ZZ,LIC_P),LIC_P),F=(E*E)%LIC_P;
 var X3=licMod(F-2n*D,LIC_P);
 var Y3=licMod(E*(D-X3)-8n*C,LIC_P);
 var Z3=licMod((Y+Z)*(Y+Z)-B-(Z*Z)%LIC_P,LIC_P);
 return[X3,Y3,Z3]}
function licJacAdd(P,Q){if(P[2]===0n)return Q;if(Q[2]===0n)return P;
 var Z1Z1=(P[2]*P[2])%LIC_P,Z2Z2=(Q[2]*Q[2])%LIC_P;
 var U1=(P[0]*Z2Z2)%LIC_P,U2=(Q[0]*Z1Z1)%LIC_P;
 var S1=(P[1]*Q[2]%LIC_P*Z2Z2)%LIC_P,S2=(Q[1]*P[2]%LIC_P*Z1Z1)%LIC_P;
 if(U1===U2){if(S1!==S2)return[0n,1n,0n];return licJacDouble(P)}
 var H=licMod(U2-U1,LIC_P),I=(2n*H)*(2n*H)%LIC_P,J=(H*I)%LIC_P;
 var r=2n*licMod(S2-S1,LIC_P),V=(U1*I)%LIC_P;
 var X3=licMod(r*r-J-2n*V,LIC_P);
 var Y3=licMod(r*(V-X3)-2n*S1*J,LIC_P);
 var Z3=licMod(((P[2]+Q[2])*(P[2]+Q[2])-Z1Z1-Z2Z2)%LIC_P*H,LIC_P);
 return[X3,Y3,Z3]}
function licScalarMul(k,X,Y){var R=[0n,1n,0n],Q=[X,Y,1n];
 while(k>0n){if(k&1n)R=licJacAdd(R,Q);Q=licJacDouble(Q);k>>=1n}return R}
function licEcdsaVerify(msgBytes,sig,pubX,pubY){
 try{
  if(!sig||sig.length!==64)return false;
  var r=licBytesBig(sig.slice(0,32)),s=licBytesBig(sig.slice(32,64));
  if(r<=0n||r>=LIC_N||s<=0n||s>=LIC_N)return false;
  var qx=licBytesBig(licB64uBytes(pubX||LIC_PUB_X)),qy=licBytesBig(licB64uBytes(pubY||LIC_PUB_Y));
  var e=licBytesBig(licSha256(msgBytes))%LIC_N;
  var w=licPowMod(s,LIC_N-2n,LIC_N);
  var P=licJacAdd(licScalarMul((e*w)%LIC_N,LIC_GX,LIC_GY),
                  licScalarMul((r*w)%LIC_N,qx,qy));
  if(P[2]===0n)return false;
  var zi=licPowMod(P[2],LIC_P-2n,LIC_P);
  var x=(P[0]*zi%LIC_P*zi)%LIC_P;
  return x%LIC_N===r}catch(err){return false}}
var _licCache={};
function licVerify(code,mid){
 code=String(code||"").trim();
 var key=code+"|"+mid;
 if(_licCache[key])return _licCache[key];
 var out={ok:false,reason:"授权码格式不对"};
 var parts=code.split(".");
 if(parts.length===3&&parts[0]==="DSCJ1"){
  var pb=licB64uBytes(parts[1]),sig=licB64uBytes(parts[2]);
  var payload=null;
  try{payload=JSON.parse(new TextDecoder().decode(pb))}catch(e){}
  if(!payload||!sig)out.reason="授权码损坏";
  else if(String(payload.mid)!==String(mid))out={ok:false,reason:"授权码商户号不匹配",payload:payload};
  else if(!/^\d{4}-\d{2}-\d{2}$/.test(payload.exp||""))out.reason="授权码到期日不对";
  else{
   var msg=new TextEncoder().encode("DSCJ1."+parts[1]);
   if(licEcdsaVerify(msg,sig))
    out={ok:true,payload:payload,exp:payload.exp,
     grace:Math.max(0,Math.min(30,parseInt(payload.g,10)||0))};
   else out.reason="授权码签名无效（被改过或不是本系统发的）"}}
 _licCache[key]=out;return out}

/* ---------- 云授权 + 机器绑定（客如云式：服务器说了算） ----------
   总账号后台按商户号发授权（到期/台数/离线天数），商家云端登录后本机绑定：
   服务器核对账号+商户号+机器指纹，超台数/拷贝到别台/停用/到期直接拒绝；
   通过后发签名租约（私钥只在云端，系统只内置公钥验签，改租约无效）。
   断网可用到租约 offline_until（默认30天），到点必须联网复核；复核自动校时。
   已有门店未开通云授权=旧方式不锁；新门店 cloudLicRequired，无租约/租约失效=锁定。 */
var LIC_CLOUD_PUB_X="QPpwBXUUgxatn81R44IcXjx_gT7OFL5kVFALIzDQwNE",
 LIC_CLOUD_PUB_Y="hQpV3xX1BYTGx32_i2jbVaWO4FOzQtdmlrVDSGOSb04";
function licSha256Hex(str){
 var bytes=licSha256(new TextEncoder().encode(String(str||""))),out="";
 for(var i=0;i<bytes.length;i++)out+=bytes[i].toString(16).padStart(2,"0");
 return out}
var _machineInfo=null,_machineInfoPromise=null;
function machineInfo(){
 if(_machineInfo)return Promise.resolve(_machineInfo);
 if(_machineInfoPromise)return _machineInfoPromise;
 var fallback=function(){
  _machineInfo={fingerprint:licSha256Hex("dscj-web-machine|"+cloudDeviceId()),
   short:"",source:"web",deviceName:"",platform:navigator.platform||""};
  _machineInfo.short=_machineInfo.fingerprint.slice(0,8).toUpperCase();
  return _machineInfo};
 if(window.dscjLicense&&window.dscjLicense.machine){
  _machineInfoPromise=window.dscjLicense.machine().then(function(m){
   if(m&&/^[0-9a-f]{64}$/.test(m.fingerprint||"")){_machineInfo=m;return m}
   return fallback()}).catch(fallback);
 }else _machineInfoPromise=Promise.resolve(fallback());
 return _machineInfoPromise}
function cloudLeaseVerify(token,mid){
 var out={ok:false,reason:"云授权租约格式不对"};
 var parts=String(token||"").trim().split(".");
 if(parts.length===3&&parts[0]==="DSCJC1"){
  var pb=licB64uBytes(parts[1]),sig=licB64uBytes(parts[2]),payload=null;
  try{payload=JSON.parse(new TextDecoder().decode(pb))}catch(e){}
  if(!payload||!sig)out.reason="云授权租约损坏";
  else if(String(payload.mid)!==String(mid))out.reason="云授权商户号不匹配";
  else if(!payload.exp||!payload.offline_until||!payload.fingerprint)
   out.reason="云授权租约不完整";
  else if(licEcdsaVerify(new TextEncoder().encode("DSCJC1."+parts[1]),sig,
    LIC_CLOUD_PUB_X,LIC_CLOUD_PUB_Y))
   out={ok:true,payload:payload};
  else out.reason="云授权租约签名无效（被改过）"}
 return out}
function __fsc103583(__fsL103582){
if(!__fsL103582.x||(!__fsL103582.x.cloudLicRequired&&!__fsL103582.x.cloudLicense&&!__fsL103582.x.cloudLicState))return {__r:1,v:(null)};
__fsL103582.verdict=(__fsL103582.x.cloudLicState&&__fsL103582.x.cloudLicState.state);
if(__fsL103582.verdict&&__fsL103582.verdict!=="active")
  return {__r:1,v:({state:"cloud-"+__fsL103582.verdict,exp:__fsL103582.x.expire||"",verdict:__fsL103582.verdict})};
if(!__fsL103582.x.cloudLicense)return {__r:1,v:({state:"cloud-none",exp:""})};
__fsL103582.v=(cloudLeaseVerify(__fsL103582.x.cloudLicense,__fsL103582.x.merchantId));
if(!__fsL103582.v.ok)return {__r:1,v:({state:"cloud-invalid",exp:"",reason:__fsL103582.v.reason})};
__fsL103582.pl=(__fsL103582.v.payload);
if(_machineInfo&&__fsL103582.pl.fingerprint!==_machineInfo.fingerprint)
  return {__r:1,v:({state:"cloud-device-mismatch",exp:fmtLocalDate(new Date(__fsL103582.pl.exp*1000)),payload:__fsL103582.pl})};
__fsL103582.nowSec=(licNow()/1000);__fsL103582.expDate=(fmtLocalDate(new Date(__fsL103582.pl.exp*1000)));
}
function __fsc103584(__fsL103582){
if(__fsL103582.nowSec>=__fsL103582.pl.exp+(__fsL103582.pl.grace||0)*86400)
  return {__r:1,v:({state:"cloud-expired",exp:__fsL103582.expDate,grace:__fsL103582.pl.grace||0,payload:__fsL103582.pl})};
if(__fsL103582.nowSec>=__fsL103582.pl.offline_until)
  return {__r:1,v:({state:"cloud-offline",exp:__fsL103582.expDate,grace:__fsL103582.pl.grace||0,payload:__fsL103582.pl})};
return {__r:1,v:({state:"active",exp:__fsL103582.expDate,grace:__fsL103582.pl.grace||0,payload:__fsL103582.pl,cloud:true,
  stop:licAddDays(__fsL103582.expDate,1+(__fsL103582.pl.grace||0))})};
}
function cloudLicInfo(x){var __fsL103582={__this:this,__args:arguments};__fsL103582.x=x;var __hs=[__fsc103583,__fsc103584];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103582);if(__o&&__o.__r)return __o.v}}
function cloudLicStateText(state){
 return{"cloud-none":"未绑定云授权 · 已锁定",
  "cloud-invalid":"云授权租约无效 · 已锁定",
  "cloud-device-mismatch":"本机与绑定机器不一致 · 已锁定",
  "cloud-expired":"云授权已到期 · 已锁定",
  "cloud-offline":"断网太久，需联网复核云授权 · 已锁定",
  "cloud-not_found":"云端没有本店授权 · 已锁定",
  "cloud-device_limit":"绑定机器已满，换电脑先解绑旧机器 · 已锁定",
  "cloud-fingerprint_mismatch":"检测到系统被拷到另一台机器 · 已锁定",
  "cloud-account_mismatch":"云端账号与本店授权不匹配 · 已锁定",
  "cloud-revoked":"云授权已被服务商停用 · 已锁定",
  "cloud-disabled":"云授权已被服务商停用 · 已锁定",
  "cloud-device_revoked":"本机已被解绑 · 已锁定"}[state]||"云授权异常 · 已锁定"}
var _cloudLicChecking=false;
function __fsp103587(__fsL103585){return (machineInfo().then(function(m){
  return cloudReq("/api/license/check",{relay:true,method:"POST",body:{
   merchant_id:String(__fsL103585.x.merchantId),device_id:cloudDeviceId(),
   fingerprint:m.fingerprint,device_name:m.deviceName||"",
   platform:m.platform||"",app_version:APP_VERSION}})}))}
function __fsc103590(__fsL103585){
_cloudLicChecking=false;
if(__fsL103585.d&&__fsL103585.d.server_time)licClockSyncServer(__fsL103585.d.server_time*1000);
if(__fsL103585.d&&__fsL103585.d.ok&&__fsL103585.d.lease){
   __fsL103585.v=(cloudLeaseVerify(__fsL103585.d.lease,__fsL103585.__up.x.merchantId));
   if(!__fsL103585.v.ok){if(__fsL103585.__up.manual)toast(__fsL103585.v.reason);return {__r:1,v:(false)};}
   __fsL103585.__up.x.cloudLicense=__fsL103585.d.lease;__fsL103585.__up.x.cloudLicRequired=true;__fsL103585.__up.x.licRequired=true;
   __fsL103585.__up.x.cloudLicState=null;__fsL103585.__up.x.cloudLicCheckedAt=Date.now();
   __fsL103585.__up.x.expire=fmtLocalDate(new Date(__fsL103585.v.payload.exp*1000));
   __fsL103585.__up.x.autoDisabledFor="";__fsL103585.__up.x.remindLoggedFor="";
   if(__fsL103585.__up.x.status==="disabled"&&!__fsL103585.__up.x.disableAt)__fsL103585.__up.x.status="active";
   log("云授权绑定",__fsL103585.__up.x.storeName+" 商户号 "+__fsL103585.__up.x.merchantId+" 机器 "
    +(_machineInfo?_machineInfo.short:"")+" 到期 "+__fsL103585.__up.x.expire
    +" 已绑 "+__fsL103585.v.payload.devices_used+"/"+__fsL103585.v.payload.max_devices+" 台");
   save();render();
   if(__fsL103585.__up.manual)toast("云授权已绑定本机 · 到期 "+__fsL103585.__up.x.expire
    +" · 断网可用到 "+fmtLocalDate(new Date(__fsL103585.v.payload.offline_until*1000)));
   return {__r:1,v:(true)};}
__fsL103585.state=((__fsL103585.d&&__fsL103585.d.state)||"unknown");
}
function __fsc103591(__fsL103585){
if(__fsL103585.__up.x.cloudLicRequired||__fsL103585.__up.x.cloudLicense){
   __fsL103585.__up.x.cloudLicState={state:__fsL103585.state,at:Date.now()};__fsL103585.__up.x.cloudLicCheckedAt=Date.now();
   log("云授权复核拒绝",__fsL103585.__up.x.storeName+" "+cloudLicStateText("cloud-"+__fsL103585.state));
   save();render()}
if(__fsL103585.__up.manual)toast(__fsL103585.state==="not_found"
   ?"云端还没有本店授权，请联系服务商按商户号 "+__fsL103585.__up.x.merchantId+" 开通"
   :cloudLicStateText("cloud-"+__fsL103585.state).replace(" · 已锁定",""));
return {__r:1,v:(false)};
}
function __fsd103589(Lup,__this,__args,d){var __fsL103585={__up:Lup,__this:__this,__args:__args};__fsL103585.d=d;var __hs=[__fsc103590,__fsc103591];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103585);if(__o&&__o.__r)return __o.v}}
function __fsp103588(__fsL103585){return (function (d){return __fsd103589(__fsL103585,this,arguments,d)})}
function __fsp103586(__fsL103585){return (__fsp103587(__fsL103585).then(__fsp103588(__fsL103585)))}
function __fsp103592(__fsL103585){return (function(err){
  _cloudLicChecking=false;
  if(__fsL103585.manual)toast(err&&err.message==="unauthorized"
   ?"云端登录已过期，重新云端登录后再绑定"
   :err&&err.message==="license_signing_not_configured"
   ?"云端授权还没配置完成，请联系服务商"
   :"联网失败，云授权没核对上，检查网络后再试");
  return false})}
function __fsc103593(__fsL103585){
__fsL103585.x=__fsL103585.x||merchantLoggedStore()||currentStore();
if(!__fsL103585.x||isTestStore(__fsL103585.x)||_cloudLicChecking)return {__r:1,v:(Promise.resolve(false))};
if(!__fsL103585.manual&&!__fsL103585.x.cloudLicRequired&&!__fsL103585.x.cloudLicense)return {__r:1,v:(Promise.resolve(false))};
if(!cloudToken()){
  if(__fsL103585.manual)toast("先云端登录：系统设置里填云端账号手机号和密码登录，再点云授权绑定");
  return {__r:1,v:(Promise.resolve(false))};}
_cloudLicChecking=true;
if(__fsL103585.manual)toast("正在联网核对云授权…");
return {__r:1,v:(__fsp103586(__fsL103585).catch(__fsp103592(__fsL103585)))};
}
function cloudLicCheck(x,manual){var __fsL103585={__this:this,__args:arguments};__fsL103585.x=x;__fsL103585.manual=manual;var __hs=[__fsc103593];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103585);if(__o&&__o.__r)return __o.v}}
function cloudLicUnbindSelf(x){
 x=x||merchantLoggedStore()||currentStore();
 if(!x||!cloudToken()){toast("先云端登录再解绑");return}
 if(!confirm("解绑本机后这台电脑将不能再用，名额腾给新电脑。确定解绑？"))return;
 machineInfo().then(function(m){
  return cloudReq("/api/license/unbind-self",{relay:true,method:"POST",body:{
   merchant_id:String(x.merchantId),device_id:cloudDeviceId(),
   fingerprint:m.fingerprint}})})
 .then(function(d){
  if(d&&d.unbound){x.cloudLicense="";x.cloudLicState={state:"device_revoked",at:Date.now()};
   log("云授权解绑本机",x.storeName+" 商户号 "+x.merchantId);save();render();
   toast("本机已解绑，新电脑云端登录后点云授权绑定")}
  else toast("云端没有本机绑定记录")})
 .catch(function(){toast("联网失败，解绑没完成，检查网络后再试")})}
function cloudLicRow(){
 var x=merchantLoggedStore()||currentStore();
 if(!x||isTestStore(x))return"";
 var info=cloudLicInfo(x),pl=info&&info.payload;
 var line=info?(info.state==="active"
   ?"云授权：已绑定本机 · 到期 "+info.exp
    +(pl?" · 已绑 "+pl.devices_used+"/"+pl.max_devices+" 台"
     +" · 断网可用到 "+fmtLocalDate(new Date(pl.offline_until*1000)):"")
   :"云授权："+cloudLicStateText(info.state))
  :"云授权：未开通（开通后绑本机，拷到别台用不了）";
 return '<p class="muted" style="margin-top:10px">'+esc(line)
  +(_machineInfo?' · 本机机器码 '+esc(_machineInfo.short)
    +(_machineInfo.source!=="hardware"?"（弱指纹）":""):"")+'</p>'
  +'<div class="row" style="flex-wrap:wrap">'
  +'<button class="btn pri big" data-act="cloud-lic-check">云授权绑定 / 联网复核</button>'
  +(x.cloudLicense?'<button class="btn big" data-act="cloud-lic-unbind">解绑本机（换电脑）</button>':"")
  +'</div>'}
/* 开机/联网/每6小时自动复核：只查已开通云授权的店，不打扰旧店 */
setTimeout(function(){
 machineInfo().then(function(){
  var x=merchantLoggedStore();
  if(x&&(x.cloudLicRequired||x.cloudLicense)){
   render();
   if(cloudToken()&&(!x.cloudLicCheckedAt
     ||Date.now()-x.cloudLicCheckedAt>6*3600000))cloudLicCheck(x,false)}})
},1500);
setInterval(function(){
 var x=merchantLoggedStore();
 if(x&&(x.cloudLicRequired||x.cloudLicense)&&cloudToken()
  &&(!x.cloudLicCheckedAt||Date.now()-x.cloudLicCheckedAt>6*3600000))
  cloudLicCheck(x,false)},3600000);
try{window.addEventListener("online",function(){
 var x=merchantLoggedStore();
 if(x&&(x.cloudLicRequired||x.cloudLicense)&&cloudToken())cloudLicCheck(x,false)})}catch(e){}
/* 防改日期：有效时间只进不退 */
var _licMaxSeen=0,_licBaseEff=0,_licBasePerf=0,_licClockInit=false;
function licClockLoad(){
 if(_licClockInit)return;_licClockInit=true;
 var m=0;
 try{if(S&&S.licClock&&+S.licClock.max>m)m=+S.licClock.max}catch(e){}
 try{var v=+localStorage.getItem("dscj_lic_clock");if(v>m)m=v}catch(e){}
 try{(S.bills||[]).forEach(function(b){
   var d=billBizDate(b);
   if(/^\d{4}-\d{2}-\d{2}$/.test(d)){
    var t=new Date(d+"T12:00:00").getTime();if(t>m)m=t}})}catch(e){}
 _licMaxSeen=m}
function licClockSave(eff){
 _licMaxSeen=eff;
 try{if(S){if(!S.licClock)S.licClock={};S.licClock.max=eff}}catch(e){}
 try{localStorage.setItem("dscj_lic_clock",String(eff))}catch(e){}}
function licNow(){
 licClockLoad();
 var sys=Date.now(),eff=Math.max(sys,_licMaxSeen);
 if(_licBaseEff){
  var mono=_licBaseEff+(performance.now()-_licBasePerf);
  if(mono>eff)eff=mono}
 else{_licBaseEff=eff;_licBasePerf=performance.now()}
 if(eff>_licMaxSeen+60000)licClockSave(eff);
 return eff}
function licToday(){return fmtLocalDate(new Date(licNow()))}
function licClockSyncServer(serverMs){ /* 云端时间可信：校正电脑日期（改表/日期不准都以服务器为准） */
 if(!serverMs||Math.abs(serverMs-Date.now())<60000&&_licMaxSeen<=serverMs+60000){
  if(serverMs>licNow())licClockSave(serverMs);return}
 licClockLoad();_licBaseEff=serverMs;_licBasePerf=performance.now();
 licClockSave(serverMs)}
function licDateTampered(){licClockLoad();
 return _licMaxSeen>Date.now()+2*86400000}
function licAddDays(dateStr,days){
 var d=new Date(dateStr+"T00:00:00");d.setDate(d.getDate()+days);
 return fmtLocalDate(d)}
function licInfo(x){
 if(!x||isTestStore(x))return{state:"test"};
 var _ci=cloudLicInfo(x);if(_ci)return _ci;
 if(x.license){
  var v=licVerify(x.license,x.merchantId);
  if(!v.ok)return{state:"invalid",reason:v.reason,exp:""};
  var stop=licAddDays(v.exp,1+v.grace);
  return{state:licToday()>=stop?"expired":"active",exp:v.exp,
   grace:v.grace,stop:stop,payload:v.payload}}
 if(x.licRequired)return{state:"none",exp:""};
 return{state:"legacy",exp:x.expire||""}}
function licLocked(x){var i=licInfo(x);
 return i.state!=="active"&&i.state!=="legacy"&&i.state!=="test"}
