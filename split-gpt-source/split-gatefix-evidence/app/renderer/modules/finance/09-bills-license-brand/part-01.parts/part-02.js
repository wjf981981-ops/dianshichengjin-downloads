function applyBillVoid(b,sel,after){
 if(!b){toast("账单不存在");return}
 if(b._voiding||b._refunding){toast("这单正在退款，别重复点");return}
 if(b.voided){toast("这单已退单，不能重复退");return}
 if(sel){ /* 归一化: 合并同行/钳数量/剔已退行, 函数层防绕过界面重复退 */
  var _selMap={},_selOut=[];
  sel.forEach(function(x){var it=(b.items||[])[x.idx];
   if(!it||it.status==="returned"||isGiftItem(it))return;
   var q=Math.max(0,Math.min(it.qty,parseInt(x.qty,10)||0));
   if(q<=0)return;
   if(_selMap[x.idx])_selMap[x.idx].qty=Math.min(it.qty,_selMap[x.idx].qty+q);
   else{_selMap[x.idx]={idx:x.idx,qty:q};_selOut.push(_selMap[x.idx])}});
  sel=_selOut;
  if(!sel.length){toast("所选菜品已退过，不能重复退");return}}
 if(isDayLocked(billBizDate(b))&&!isBossRole()){
  toast(billBizDate(b)+" 已日结锁定，退单改账要老板权限");return}
 if(!b._voidSupAuthed){
  var _vc=billVoidRefundCalc(b,sel);
  var _vAmt=Math.round((_vc.refund+(_vc.creditCut||0))*100)/100;
  var _vMsg=limitCheck("retAmt",_vAmt,"退单");
  if(_vMsg){supAuthModal("退单超限",_vMsg+"。本单退 "+money(_vAmt),
    function(){authLog("退单超限",b.id+" 退 "+money(_vAmt));
     b._voidSupAuthed=true;applyBillVoid(b,sel,after)});return}}
 /* sel=null 整单退；否则 [{idx,qty}] 勾选退 */
 var calc=billVoidRefundCalc(b,sel),refund=calc.refund;
 var retItems=sel?sel.map(function(x){var it=b.items[x.idx];
   return Object.assign({},it,{qty:x.qty,status:"sent",_idx:x.idx})})
  :(b.items||[]).filter(function(i){
   return i.status!=="returned"&&!isGiftItem(i)})
   .map(function(it){return Object.assign({},it,{status:"sent"})});
 var doApply=function(){
  billStockRestore(b,retItems,"退单回库");
  billMemberRollback(b,sel?(calc.ratioOrig!=null?calc.ratioOrig:calc.ratio):1,"退单退款");
  if(sel){
   sel.slice().sort(function(a,c){return c.idx-a.idx}).forEach(function(x){
    var it=b.items[x.idx];if(!it)return;
    it.returnedQty=Math.round(((it.returnedQty||0)+x.qty)*1000)/1000;
    if(x.qty>=it.qty)it.status="returned";
    else{it.qty-=x.qty;
     /* 退行追加末尾不插入中间: 插入会移位 stockMoves.itemIdx 致后续回库找不到/错菜 */
     b.items.push(Object.assign({},it,{qty:x.qty,status:"returned",
      returnedQty:x.qty}))}});
   b.paid=Math.max(0,Math.round((b.paid-refund)*100)/100);
   if(b.subtotal!=null)b.subtotal=Math.max(0,
    Math.round((b.subtotal-calc.selAmt)*100)/100);
   var left=(b.items||[]).some(function(i){
    return i.status!=="returned"&&!isGiftItem(i)});
   if(!left){b.voided=true;b.voidedAmt=Math.round(
     ((b.voidedAmt||0)+refund)*100)/100;b.paid=0;b.subtotal=0;
    couponReturnOnRefund(b)}
  }else{
   (b.items||[]).forEach(function(it){
    if(it.status!=="returned"&&!isGiftItem(it))
     it.returnedQty=Math.round(((it.returnedQty||0)+(it.qty||0))*1000)/1000});
   b.voided=true;b.voidedAmt=Math.round(((b.voidedAmt||0)+refund)*100)/100;
   b.paid=0;b.subtotal=0;couponReturnOnRefund(b)}
  if(calc.creditCut>0&&b.creditAmt!=null){
   b.creditAmt=Math.max(b.creditPaid||0,
    Math.round((b.creditAmt-calc.creditCut)*100)/100);
   b.creditSettled=creditOwedOf(b)<=0.001}
  if(refund>0||(calc.refundPrepaid||0)>0){
   if(!Array.isArray(b.refundPays))b.refundPays=[];
   /* 组合支付按各方式占比分 refundChannel 总额, 余额/押金不混入 */
   if(Array.isArray(b.comboPays)&&b.comboPays.length
     &&(calc.refundChannel||0)>0){
    var _comboSum=b.comboPays.reduce(function(a,cp){
     return a+(cp.amount||0)},0),_comboDone=0;
    b.comboPays.forEach(function(cp,ci){
     var _a=ci===b.comboPays.length-1
      ?Math.round((calc.refundChannel-_comboDone)*100)/100
      :(_comboSum>0?Math.round(calc.refundChannel
        *(cp.amount||0)/_comboSum*100)/100:0);
     _comboDone=Math.round((_comboDone+_a)*100)/100;
     if(_a>0)b.refundPays.push({method:cp.method,amount:_a})})}
   else if((calc.refundChannel||0)>0)
    b.refundPays.push({method:b.method||"现金",amount:calc.refundChannel});
   if((calc.refundBal||0)>0)
    b.refundPays.push({method:"会员余额",amount:calc.refundBal});
   if((calc.refundDeposit||0)>0){
    b.refundPays.push({method:"押金",amount:calc.refundDeposit});
    b._rbDep=Math.round(((b._rbDep||0)+calc.refundDeposit)*100)/100;
    depositLedgerAdd("退押金",calc.refundDeposit,
     b.depositMethod||"现金",b.depositTradeNo||"","已退",
     {billId:b.id,tableId:b.tableId||"",name:b.memberName||"",
      table:b.label||""},"退单退押金抵扣部分")}
   if((calc.refundPrepaid||0)>0){
    b.refundPays.push({method:"预付抵扣",amount:calc.refundPrepaid});
    b._rbPrepaid=Math.round(((b._rbPrepaid||0)
     +calc.refundPrepaid)*100)/100;
    var _ppAcct=b.prepaidAcctId?prepaidAcctById(b.prepaidAcctId):null;
    if(_ppAcct){_ppAcct.balance=Math.round(
      ((+_ppAcct.balance||0)+calc.refundPrepaid)*100)/100;
     prepaidLedgerAdd("退款退预付",_ppAcct,calc.refundPrepaid,
      "预付抵扣","","已退",b.id,"退单退回预付款账户")}
    else{b.prepaidRestorePending=Math.round(
      ((b.prepaidRestorePending||0)+calc.refundPrepaid)*100)/100;
     log("退预付待核",b.id+" 预付 "+money(calc.refundPrepaid)
      +" 无预付款账户对应, 待人工核对")}}}
  b._u=Date.now();
  if(Array.isArray(b.comboPays)&&b.comboPays.length){
   var keepRatio=sel?Math.max(0,1-calc.ratio):0;
   b.comboPays=b.comboPays.map(function(cp){
    return Object.assign({},cp,
     {amount:Math.round((cp.amount||0)*keepRatio*100)/100})})
    .filter(function(cp){return cp.amount>0})}
  b._voidSupAuthed=false;
  b.refundAmt=Math.round(((b.refundAmt||0)+refund)*100)/100;
  if(refund>0)invoiceRed(b,refund,sel?"退菜红冲":"退单红冲");
  log("退单",b.id+" "+(sel?"退菜":"整单退")+" 退 "+money(refund));
  cloudAudit("退单","退单 "+b.id+" 退 "+money(refund));
  /* T513 老板退已锁日单: 快照同步重算, 日报/月报/日结交班三处一致 */
  var _dcSync=isDayLocked(billBizDate(b))
   ?syncDayCloseSnapshot(billBizDate(b),"老板退已锁单 "+b.id):null;
  save();
  printStationTickets({name:b.label||"",area:b.tableArea||"",
    memberId:b.memberId||"",people:b.people||0},
   retItems,"return","退菜单",
   (!sel?"整单退 · ":"")+"退款金额 "+money(refund)
    +(calc.creditCut>0?" · 挂账应收冲减 "+money(calc.creditCut):""));
  if(after)after(refund);else{closeModal();render()}
  toast("已退单，退款 "+money(refund)
   +(calc.creditCut>0?"，挂账应收冲减 "+money(calc.creditCut):"")
   +(_dcSync&&_dcSync.adjustedAt?"，日结快照已同步实收 "
     +money((_dcSync.snapshot||{}).paid||0):"")
   +"，退菜单已自动打印，报表已冲回")};
 b._voiding=true;
 var _doApply0=doApply;
 doApply=function(){try{_doApply0()}finally{b._voiding=false;delete b._pendingRefundKey}};
 if(b.payTradeNo&&!b.refunded&&(calc.refundChannel||0)>0){
  if(!b._pendingRefundKey)b._pendingRefundKey=b.id+"-R"+Date.now().toString(36)
   +Math.random().toString(36).slice(2,7);
  flushSave(); /* 幂等键先真落账(save防抖250ms崩溃会丢), 重试同一键服务端可去重 */
  toast("正在真支付原路退款 "+money(calc.refundChannel)
   +((calc.refundBal||0)>0?"，退会员余额 "+money(calc.refundBal):"")
   +((calc.refundDeposit||0)>0?"，退押金 "+money(calc.refundDeposit):"")
   +"…");
  refundBillReal(b,calc.refundChannel,"退单",b._pendingRefundKey)
   .then(function(){b._refundPending=false;
    if(!sel)b.refunded=true;doApply()})
   .catch(function(e){b._voiding=false;
    if(e&&e.pending){b._refundPending=true;save();
     toast("退款待确认，没退单："+(e.message||e)
      +"。稍后再点退单用同一退款单号查确认，不要现金另退")}
    else toast("退款失败，没退单："+(e.message||e))});
 }else doApply()}
/* ---------- 挂单 ---------- */
function vHolds(){
 var back=isRetailMode()?'<button class="btn" data-act="go" data-v="fast">← 返回零售</button>'
  :'<button class="btn" data-act="go" data-v="biz">← 返回桌台</button>';
 var h='<div class="row" style="margin-bottom:12px">'+back+'<b style="font-size:16px">挂单 / 取单</b></div>';
 if(!S.holds.length)return h+'<div class="card">暂无挂单</div>';
 return h+'<div class="cols">'+S.holds.map(function(hd){
  return '<div class="card"><b>'+esc(hd.label)+'</b> <span class="muted">'+hd.time+" 挂单 · "+hd.items.length+' '+(MODE_UNIT[bizModeName()]||"道")+'</span>'
   +'<div class="muted" style="margin:8px 0">'+hd.items.map(function(i){return esc(i.name)+"x"+i.qty}).join("、")+"</div>"
   +'<div class="money" style="font-size:19px">'+money(orderTotal(hd.items))+"</div>"
   +'<div class="row" style="margin-top:10px"><button class="btn pri grow" data-act="hold-resume" data-id="'+hd.id+'">取单继续</button>'
   +'<button class="btn grow" data-act="hold-checkout" data-id="'+hd.id+'">直接结账</button>'
   +'<button class="btn grow" data-act="hold-del" data-id="'+hd.id+'">删挂单</button></div></div>'}).join("")+"</div>";
}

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
function cloudLicInfo(x){
 if(!x||(!x.cloudLicRequired&&!x.cloudLicense&&!x.cloudLicState))return null;
 var verdict=x.cloudLicState&&x.cloudLicState.state;
 if(verdict&&verdict!=="active")
  return{state:"cloud-"+verdict,exp:x.expire||"",verdict:verdict};
 if(!x.cloudLicense)return{state:"cloud-none",exp:""};
 var v=cloudLeaseVerify(x.cloudLicense,x.merchantId);
 if(!v.ok)return{state:"cloud-invalid",exp:"",reason:v.reason};
 var pl=v.payload;
 if(_machineInfo&&pl.fingerprint!==_machineInfo.fingerprint)
  return{state:"cloud-device-mismatch",exp:fmtLocalDate(new Date(pl.exp*1000)),payload:pl};
 var nowSec=licNow()/1000,expDate=fmtLocalDate(new Date(pl.exp*1000));
 if(nowSec>=pl.exp+(pl.grace||0)*86400)
  return{state:"cloud-expired",exp:expDate,grace:pl.grace||0,payload:pl};
 if(nowSec>=pl.offline_until)
  return{state:"cloud-offline",exp:expDate,grace:pl.grace||0,payload:pl};
 return{state:"active",exp:expDate,grace:pl.grace||0,payload:pl,cloud:true,
  stop:licAddDays(expDate,1+(pl.grace||0))}}
