function memberCouponsModal(mid){
 var m=memberById(mid);if(!m)return;
 ensureMemberCfg();ensureMarketingCfg();
 if(!Array.isArray(m.coupons))m.coupons=[];
 m.coupons.forEach(function(c){if(!c.id)c.id=uid("mc")});
 var todayS=localToday();
 function stOf(c){return c.used?"used":(c.expireAt&&c.expireAt<todayS?"expired":"unused")}
 function daysLeft(c){if(!c.expireAt)return null;
  return Math.round((new Date(c.expireAt+"T12:00:00")-new Date(todayS+"T12:00:00"))/86400000)}
 function row(c){
  var st=stOf(c),dl=daysLeft(c);
  var amt=c.discountRate?c.discountRate+"折":("减"+money(c.amount||0));
  return '<div class="row" style="align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)">'
   +'<div class="grow"><b>'+esc(c.name||"优惠券")+'</b> <span class="badge '
   +(st==="unused"?"b-free":st==="used"?"b-res":"b-busy")+'">'
   +(st==="unused"?"未用":st==="used"?"已用":"已过期")+'</span>'
   +'<div class="muted" style="margin-top:4px">'+esc(c.type||"满减券")+' · 满'+money(c.threshold||0)+amt
   +' · 领取 '+esc(String(c.issuedAt||"—").slice(0,10))
   +(c.used?' · 使用 '+esc(String(c.usedAt||"—").slice(0,16)):"")
   +' · 到期 '+esc(c.expireAt||"—")
   +(st==="unused"&&dl!=null?' · 还剩 '+dl+' 天':"")
   +(c.source?' · '+esc(c.source):"")+'</div></div>'
   +'<button class="btn danger" data-act="member-coupon-del" data-id="'+m.id
   +'" data-v="'+c.id+'">删除</button></div>'}
 function sec(title,st){
  var list=m.coupons.filter(function(c){return stOf(c)===st});
  return '<h3 style="margin:16px 0 4px">'+title+'（'+list.length+' 张）</h3>'
   +(list.length?list.map(row).join(""):'<p class="muted">暂无</p>')}
 var tpls=S.coupons.filter(function(c){return c.on});
 var opts=tpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
  +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join("");
 var mx=S.mktExtra||{};
 function packOpts(sel){return '<option value="">无</option>'+tpls.map(function(c){
  return '<option value="'+c.id+'"'+(sel===c.id?" selected":"")+'>'+esc(c.name)+"</option>"}).join("")}
 var unused=m.coupons.filter(function(c){return stOf(c)==="unused"}).length;
 showModal("<h2>优惠券 · "+esc(m.name)+"</h2>"
  +'<p class="muted" style="margin-top:0">卡号 '+esc(m.cardNo||"—")+' · 共 '
  +m.coupons.length+' 张 · 未用 '+unused+' 张</p>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end">'
  +'<label class="f grow"><span>发券</span><select id="mc-tpl">'
  +(opts||'<option value="">暂无已启用优惠券（先去营销活动启用）</option>')+'</select></label>'
  +'<label class="f" style="width:90px"><span>张数</span>'
  +'<input id="mc-qty" type="number" min="1" max="99" value="1"></label>'
  +'<button class="btn pri big" data-act="member-coupon-issue" data-id="'+m.id+'">发券</button></div>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end;margin-top:10px">'
  +'<label class="f grow"><span>发券包</span><input id="mc-pack-name" value="'
  +esc(mx.packName||"会员权益包")+'"></label>'
  +'<label class="f grow"><span>包内券1</span><select id="mc-pack1">'+packOpts(mx.packC1)+'</select></label>'
  +'<label class="f grow"><span>包内券2</span><select id="mc-pack2">'+packOpts(mx.packC2)+'</select></label>'
  +'<label class="f grow"><span>包内券3</span><select id="mc-pack3">'+packOpts(mx.packC3)+'</select></label>'
  +'<button class="btn pri big" data-act="member-coupon-pack" data-id="'+m.id+'">发券包</button></div>'
  +sec("未用","unused")+sec("已用","used")+sec("已过期","expired")
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)}
function applicableMembers(levelName){ensureMemberCfg();
 if(!levelName||levelName==="全部会员")return S.members.slice();
 return S.members.filter(function(m){return m.level===levelName})}
/* 店面短信账户：余额条数 / 充值记录 / 发送记录（系统设置 → 短信充值） */
var SMS_PACKS=[[100,10],[500,45],[1000,80],[5000,350]];
function smsSeedRecharges(){return[
 {id:uid("sr"),time:new Date(Date.now()-864e5*3).toISOString().slice(0,10)+" 10:24",
  count:500,amount:45,pay:"微信",status:"充值成功",balanceAfter:886},
 {id:uid("sr"),time:new Date(Date.now()-864e5*26).toISOString().slice(0,10)+" 15:08",
  count:500,amount:45,pay:"支付宝",status:"充值成功",balanceAfter:500}]}
function ensureSmsAccount(){
 if(!Array.isArray(S.smsQueue))S.smsQueue=[];
 if(!S.smsAccount){S.smsAccount={balance:386,totalRecharged:1000,totalUsed:614};
  if(!Array.isArray(S.smsRecharges))S.smsRecharges=smsSeedRecharges()}
 if(!Array.isArray(S.smsRecharges))S.smsRecharges=[];
 ["balance","totalRecharged","totalUsed"].forEach(function(k){
  S.smsAccount[k]=Math.max(0,parseInt(S.smsAccount[k],10)||0)});
 return S.smsAccount}
function smsSegments(text){
 var len=String(text||"").length;
 return Math.max(1,Math.ceil(len/70))}
function smsEnqueue(entry){ensureSmsAccount();
 entry.id=entry.id||uid("sms");
 entry.segments=smsSegments(entry.text);
 var phoneOk=/^1[3-9]\d{9}$/.test(String(entry.phone||"").replace(/[\s-]/g,""));
 if(!phoneOk){entry.status="发送失败";entry.failReason="手机号不对";
  entry.billed=0}
 else if(S.smsAccount.balance>=entry.segments){
  entry.billed=0;
  entry.status="待发送（短信未接通）";entry.failReason="短信通道未接通"}
 else{entry.status="发送失败";entry.failReason="短信余额不足";
  entry.billed=0}
 entry.balanceAfter=S.smsAccount.balance;
 S.smsQueue.unshift(entry);S.smsQueue=S.smsQueue.slice(0,1000);return entry}
/* 短信验证码：6位，5分钟有效，60秒重发间隔，错5次作废。短信通道未接通时如实报，不假装已发送 */
var _smsCodes={};
function smsCodeSend(key,phone,label){
 phone=String(phone||"").replace(/[\s-]/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
 if(!/^1[3-9]\d{9}$/.test(phone))return{ok:false,msg:"手机号不对，先绑定11位手机号"};
 var cur=_smsCodes[key];
 if(cur&&Date.now()-cur.sentAt<60000)
  return{ok:false,msg:"验证码刚发过，"+Math.ceil((60000-(Date.now()-cur.sentAt))/1000)+"秒后再发"};
 var code=String(Math.floor(100000+Math.random()*900000));
 _smsCodes[key]={hash:passHash("smscode:"+key+":"+code),phone:phone,
  exp:Date.now()+5*60000,sentAt:Date.now(),tries:0};
 var entry=smsEnqueue({time:today()+" "+nowT(),phone:phone,name:"",
  text:"【"+S.store.name+"】"+(label||"验证码")+"："+code+"，5分钟内有效，请勿告诉他人。",
  kind:"短信验证码"});
 save();
 if(entry.status.indexOf("未接通")>=0)
  return{ok:false,pending:true,msg:"短信通道未接通，验证码发不出去。通道接通后可用；现在请用原密码/店长授权码"};
 if(entry.status.indexOf("失败")>=0)
  return{ok:false,msg:"验证码发送失败："+(entry.failReason||entry.status)};
 return{ok:true,msg:"验证码已发到 "+maskPhone(phone)+"，5分钟内有效"}}
function smsCodeCheck(key,code){
 var cur=_smsCodes[key];
 if(!cur)return{ok:false,msg:"先点发送验证码"};
 if(Date.now()>cur.exp){delete _smsCodes[key];return{ok:false,msg:"验证码已过期，重新发送"}}
 cur.tries++;
 if(cur.tries>5){delete _smsCodes[key];return{ok:false,msg:"验证码错太多次已作废，重新发送"}}
 if(!passVerify("smscode:"+key+":"+String(code||"").trim(),cur.hash))
  return{ok:false,msg:"验证码不对"};
 delete _smsCodes[key];return{ok:true}}
function smsTextMask(x){
 return /验证码/.test(x.kind||"")?"验证码短信（内容已隐藏）":(x.text||"")}
function smsCardHtml(){var a=ensureSmsAccount();
 var h='<div class="card" id="smsCard" style="border:1px solid var(--primary)"><h3>短信</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">剩余短信</div><div class="v">'+a.balance+' 条</div></div>'
  +'<div><div class="l">累计充值</div><div class="v">'+a.totalRecharged+' 条</div></div>'
  +'<div><div class="l">累计发送</div><div class="v">'+a.totalUsed+' 条</div></div>'
  +'<div><div class="l">发送记录</div><div class="v">'+S.smsQueue.length+' 条</div></div></div>'
  +'<label class="row" style="gap:8px;margin:10px 0"><input type="checkbox" data-act="sms-checkout-toggle" '+(S.settings.smsCheckout!==false?"checked":"")+'>结账后自动发消费短信给会员</label>'
  +(a.balance<100?'<p style="color:#c93b32;font-weight:700">剩余短信不足 100 条：真支付未接通，选套餐提交申请、线下付款后由总部开通加额度。</p>':"")
  +'<p class="muted">真支付未接通：选套餐提交申请，线下付款后由总部开通加额度，不会自动到账。</p>'
  +'<h3 style="margin-top:22px">申请开通短信套餐</h3>'
  +'<p class="muted">真支付未接通：点套餐只是提交申请，不加额度；线下付款后由总部开通加额度。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:12px">'
  +[[500,40],[1000,80],[3000,240],[10000,800]].map(function(pk){
     return '<button class="btn big" data-act="sms-open" data-v="'+pk[0]+'" data-price="'+pk[1]+'">'
      +pk[0]+' 条 · '+pk[1]+'<br><small>提交申请</small></button>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:22px">短信发送记录（'+S.smsQueue.length+'）</h3>'
  +(S.smsQueue.length?S.smsQueue.slice(0,30).map(function(x){
     return '<div style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<b>'+esc(x.name||x.phone||"")+'</b> <span>'+esc(maskPhone(x.phone||""))+'</span> '
      +'<span class="badge b-res">'+esc(x.kind||"短信")+'</span>'
      +'<div class="muted">'+esc(x.time||"")+" · "+esc(x.status||"")+'</div>'
      +'<div style="margin-top:3px">'+esc(smsTextMask(x))+"</div></div>"}).join("")
    :'<p class="muted">暂无发送记录，会员短信和预订短信发送后记在这里。</p>')
  +"</div>";
 return h}
function smsRechargeModal(count,amount){var a=ensureSmsAccount();
 showModal("<h2>短信充值</h2>"
  +'<div class="info-grid">'
  +'<div><div class="l">充值条数</div><div class="v">'+count+' 条</div></div>'
  +'<div><div class="l">应付金额</div><div class="v">'+money(amount)+'</div></div>'
  +'<div><div class="l">当前剩余</div><div class="v">'+a.balance+' 条</div></div>'
  +'<div><div class="l">总部开通后剩余</div><div class="v">'+(a.balance+count)+' 条</div></div></div>'
  +'<p class="muted">真支付未接通：提交申请不加额度，线下付款后由总部开通。</p>'
   +'<label class="f"><span>线下付款方式</span><select id="sms-pay-method" aria-label="短信线下付款方式">'
  +'<option>微信</option><option>支付宝</option></select></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="sms-recharge-do" data-count="'+count
  +'" data-amount="'+amount+'">提交申请</button></div>')}
var _smsExtraPhones=[];
