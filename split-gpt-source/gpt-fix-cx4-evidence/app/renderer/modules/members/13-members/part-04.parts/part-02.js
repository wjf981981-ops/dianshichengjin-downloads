function memberWakeHtml(){
 ensureMemberCfg();
 var wake=S.memberRules.wakeDays||30;
 var dormant=S.members.filter(function(m){
  return memDaysSince(memBillStats(m).last||m.joinedAt)>=wake
   &&!m.blacklist&&m.cardStatus!=="注销"});
 var black=S.members.filter(function(m){return m.blacklist});
 var family=S.members.filter(function(m){return m.cardType==="家庭卡"});
 var company=S.members.filter(function(m){return m.cardType==="企业卡"});
 var h='<div class="card" id="memberWake" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<h3 style="font-size:19px">沉睡唤醒 · 黑名单 · 家庭/企业卡</h3>'
  +'<div class="kpi">'
  +'<div class="card"><div class="l">沉睡会员（'+wake+'天未到店）</div><div class="v">'
  +dormant.length+' 人</div></div>'
  +'<div class="card"><div class="l">黑名单</div><div class="v">'+black.length+' 人</div></div>'
  +'<div class="card"><div class="l">家庭卡</div><div class="v">'+family.length+' 张</div></div>'
  +'<div class="card"><div class="l">企业卡</div><div class="v">'+company.length+' 张</div></div>'
  +"</div>"
  +'<div class="mp-form">'
  +'<label class="f"><span>沉睡天数</span><input id="wk-days" type="number" min="1" value="'+wake+'"></label>'
  +'<label class="f"><span>唤醒券金额（元）</span><input id="wk-amt" type="number" min="0" value="'
  +(S.memberRules.wakeCouponAmt||15)+'"></label>'
  +'<label class="f"><span>唤醒券门槛（元）</span><input id="wk-th" type="number" min="0" value="'
  +(S.memberRules.wakeCouponTh||100)+'"></label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri" data-act="wake-save">保存唤醒设置</button>'
  +'<button class="btn teal" data-act="wake-coupon">给沉睡会员发唤醒券</button>'
  +'<button class="btn" data-act="wake-sms">给沉睡会员发短信</button></div>';
 if(dormant.length)h+='<p class="muted" style="margin-top:12px">沉睡会员：'
  +dormant.slice(0,15).map(function(m){
    return esc(m.name)+"（"+memDaysSince(memBillStats(m).last||m.joinedAt)+"天）"}).join("、")
  +"</p>";
 if(black.length)h+='<p class="muted">黑名单：'
  +black.map(function(m){return esc(m.name)+(m.blackReason?"（"+esc(m.blackReason)+"）":"")}).join("、")
  +"，结账会被拦截，在会员详情里可移出。</p>";
 if(company.length)h+='<p class="muted">企业卡：'
  +company.map(function(m){return esc(m.company||m.name)}).join("、")+"</p>";
 h+='<div class="cols" style="margin-top:14px"><div>'
  +'<label class="switch"><input type="checkbox" id="mr-cross"'
  +(S.memberRules.crossStore?" checked":"")+'> 跨店消费通用（储值/积分/券）</label>'
  +'<label class="switch"><input type="checkbox" id="mr-black-block"'
  +(S.memberRules.blacklistBlock!==false?" checked":"")+'> 黑名单结账拦截</label>'
  +'</div><div class="row"><button class="btn pri" data-act="member-rule-save">保存跨店/黑名单设置</button></div></div>';
 return h+"</div>"}
/* 会员卡查询：卡号/手机号/扫码查余额积分等级状态流水 */
var cardQueryId="",cardQueryMsg="";
function memberByCard(q){bigMemberSearchDb(String(q||"").replace(/^MEMBER:/i,""));
 q=String(q||"").trim();
 if(q.toUpperCase().indexOf("MEMBER:")===0)q=q.slice(7);
 var m=S.members.filter(function(x){return x.cardNo===q})[0]
  ||S.members.filter(function(x){return x.phone===q})[0]
  ||S.members.filter(function(x){return (x.familyPhones||[]).indexOf(q)>=0})[0];
 return m||null}
function memberCardQueryHtml(){
 ensureMemberCfg();
 var m=cardQueryId?memberById(cardQueryId):null;
 var h='<div class="card" id="memberCardQuery" style="border:1.5px solid var(--primary)">'
  +'<h3 style="font-size:19px">会员卡查询</h3>'
  +'<div class="row"><input id="cardq-input" class="grow" placeholder="输入会员卡号 / 手机号，或扫会员卡二维码" aria-label="会员卡号">'
  +'<button class="btn pri big" data-act="cardq-go">查卡</button>'
  +'<button class="btn teal big" data-act="cardq-scan">扫码查卡</button></div>'
  +(cardQueryMsg?'<p class="muted" style="margin-top:8px">'+esc(cardQueryMsg)+"</p>":"");
 if(m){
  var led=allMemberLedger().filter(function(x){return x.memberId===m.id}).slice(0,10);
  var unused=(m.coupons||[]).filter(function(c){return !c.used});
  h+='<div class="info-grid" style="margin-top:14px">'
   +'<div><div class="l">会员</div><div class="v">'+esc(m.name)+"</div></div>"
   +'<div><div class="l">等级</div><div class="v">'+esc(m.level)+"</div></div>"
   +'<div><div class="l">卡状态</div><div class="v">'+esc(m.cardStatus||"正常")
   +(m.blacklist?" · 黑名单":"")+"</div></div>"
   +'<div><div class="l">储值余额</div><div class="v">'+money(m.balance-(m.giftBalance||0))+"</div></div>"
   +'<div><div class="l">赠送余额</div><div class="v">'+money(m.giftBalance||0)+"</div></div>"
   +'<div><div class="l">积分</div><div class="v">'+m.points+"</div></div>"
   +'<div><div class="l">累计消费</div><div class="v">'+money(m.totalSpent||0)+"</div></div>"
   +'<div><div class="l">未用券 / 权益卡</div><div class="v">'+unused.length+" 张 / "
   +(m.cards||[]).filter(function(c){return c.status==="正常"}).length+" 张</div></div>"
   +'<div><div class="l">卡号</div><div class="v" style="font-size:14px">'+esc(m.cardNo||"")+"</div></div>"
   +'<div><div class="l">手机号</div><div class="v" style="font-size:14px">'+esc(maskPhone(m.phone))+"</div></div>"
   +'<div><div class="l">开卡费</div><div class="v">'+money(m.cardFee||0)+(m.cardFeeMethod?" · "+esc(m.cardFeeMethod):"")+"</div></div>"
   +'<div><div class="l">备注</div><div class="v" style="font-size:14px">'+esc(m.note||"—")+"</div></div></div>"
   +'<div class="row" style="margin-top:10px">'
   +'<button class="btn" data-act="member-detail" data-id="'+m.id+'">详情</button>'
   +'<button class="btn" data-act="member-recharge" title="储值 Ctrl+Shift+C" data-id="'+m.id+'">储值</button>'
   +'<button class="btn" data-act="member-card" data-id="'+m.id+'">会员卡</button></div>'
   +'<h3 style="margin-top:16px">最近流水</h3>'
   +(led.length?'<table><tr><th>时间</th><th>类型</th><th>金额</th><th>积分</th><th>说明</th></tr>'
     +led.map(function(x){return "<tr><td>"+esc(x.time)+"</td><td>"+esc(x.type)+"</td><td>"
      +(x.amount?money(x.amount):"—")+"</td><td>"+(x.points?(x.points>0?"+":"")+x.points:"—")
      +"</td><td>"+esc(x.note)+"</td></tr>"}).join("")+"</table>"
     :'<p class="muted">暂无流水</p>')}
 return h+"</div>"}
var cardScanStream=null,cardScanTimer=null;
function cardScanStop(){
 if(cardScanTimer){clearInterval(cardScanTimer);cardScanTimer=null}
 if(cardScanStream){cardScanStream.getTracks().forEach(function(t){t.stop()});
  cardScanStream=null}}
function cardScanStart(){
 showModal("<h2>扫码查会员卡</h2>"
  +'<div id="cardq-scan-box"><p class="muted">正在打开摄像头…</p></div>'
  +'<div class="row" style="margin-top:10px"><input id="cardq-gun" class="grow" '
  +'placeholder="扫码枪扫这里，或手动输入卡号回车" aria-label="扫码枪查卡">'
  +'<button class="btn pri" data-act="cardq-gun-go">查卡</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
 var gun=$("#cardq-gun");if(gun){gun.focus();
  gun.addEventListener("keydown",function(e){
   if(e.key==="Enter"){e.preventDefault();
    var b=document.querySelector('[data-act="cardq-gun-go"]');if(b)b.click()}})}
 var box=$("#cardq-scan-box");
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
  ||typeof BarcodeDetector==="undefined"){
  box.innerHTML='<p class="muted">此设备不支持摄像头扫码，用扫码枪或手动输入卡号。</p>';return}
 navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}})
 .then(function(stream){
  cardScanStream=stream;
  box.innerHTML='<video id="cardq-video" playsinline muted '
   +'style="width:100%;max-height:320px;border-radius:14px;background:#000"></video>'
   +'<p class="muted">把会员卡二维码对准摄像头</p>';
  var v=$("#cardq-video");v.srcObject=stream;v.play();
  var det;
  try{det=new BarcodeDetector({formats:["qr_code","code_128","ean_13","code_39"]})}
  catch(e){det=new BarcodeDetector()}
  cardScanTimer=setInterval(function(){
   if(!v||v.readyState<2)return;
   det.detect(v).then(function(codes){
    if(codes&&codes.length){
     var raw=codes[0].rawValue||"";
     cardScanStop();closeModal();cardQueryDo(raw)}}).catch(function(){})},350)})
 .catch(function(){
  box.innerHTML='<p class="muted">摄像头打不开（未授权或无摄像头），用扫码枪或手动输入卡号。</p>'})}
function cardQueryDo(q){
 ensureMemberCfg();
 var m=memberByCard(q);
 if(m){cardQueryId=m.id;
  cardQueryMsg="查到会员："+m.name+" · "+m.level+" · 余额 "+money(m.balance)
   +" · 积分 "+m.points+" · "+(m.cardStatus||"正常")}
 else{cardQueryId="";cardQueryMsg="没查到这张卡，核对卡号或手机号再试"}
 if(document.querySelector("#mask.show #memberCardQuery")){
  showModal("<h2>会员查卡</h2>"+memberCardQueryHtml()
   +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);return}
 render();
 var el=document.getElementById("memberCardQuery");
 if(el)el.scrollIntoView({behavior:"smooth",block:"start"})}
/* 会员短信发送记录：时间会员手机号内容类型成功失败扣条数余额，筛选查询 */
var smsRecQ="",smsRecType="全部类型",smsRecStatus="全部状态";
function __fsc104739(__fsL104736){
if(smsRecType!=="全部类型"&&(__fsL104736.x.kind||"短信")!==smsRecType)return {__r:1,v:(false)};
if(smsRecStatus==="成功"&&String(__fsL104736.x.status||"").indexOf("成功")<0)return {__r:1,v:(false)};
if(smsRecStatus==="失败"&&String(__fsL104736.x.status||"").indexOf("失败")<0)return {__r:1,v:(false)};
if(!__fsL104736.__up.q)return {__r:1,v:(true)};
}
function __fsc104740(__fsL104736){
return {__r:1,v:((__fsL104736.x.name||"").toLowerCase().indexOf(__fsL104736.__up.q)>=0
   ||String(__fsL104736.x.phone||"").indexOf(__fsL104736.__up.q)>=0
   ||(__fsL104736.x.text||"").toLowerCase().indexOf(__fsL104736.__up.q)>=0)};
}
function __fsd104738(Lup,__this,__args,x){var __fsL104736={__up:Lup,__this:__this,__args:__args};__fsL104736.x=x;var __hs=[__fsc104739,__fsc104740];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104736);if(__o&&__o.__r)return __o.v}}
function __fsp104737(__fsL104736){return (function (x){return __fsd104738(__fsL104736,this,arguments,x)})}
function __fsc104741(__fsL104736){
__fsL104736.all=(S.smsQueue||[]);
__fsL104736.types=(["全部类型"].concat(Array.from(new Set(__fsL104736.all.map(function(x){
  return x.kind||"短信"})))));
__fsL104736.q=(smsRecQ.trim().toLowerCase());
__fsL104736.list=((__fsL104736.all).filter(__fsp104737(__fsL104736)));
__fsL104736.okN=(__fsL104736.all.filter(function(x){return String(x.status||"").indexOf("成功")>=0}).length);
__fsL104736.failN=(__fsL104736.all.filter(function(x){return String(x.status||"").indexOf("失败")>=0}).length);
__fsL104736.billed=(__fsL104736.all.reduce(function(s,x){return s+(x.billed||0)},0));
__fsL104736.bal=((S.smsAccount&&S.smsAccount.balance!=null)?S.smsAccount.balance:"—");
__fsL104736.h=('<h3 style="margin-top:20px">发送记录</h3>'
  +'<p class="muted">共 '+__fsL104736.all.length+" 条 · 成功 "+__fsL104736.okN+" · 失败 "+__fsL104736.failN
  +" · 已扣 "+__fsL104736.billed+" 条 · 短信余额 "+__fsL104736.bal+" 条</p>"
  +'<div class="row" style="margin:10px 0 6px">'
  +'<input id="sms-rec-q" class="grow" placeholder="会员 / 手机号 / 内容" value="'
  +esc(smsRecQ)+'" aria-label="短信记录查询">'
  +'<select id="sms-rec-type" aria-label="短信类型">'
  +__fsL104736.types.map(function(t){return '<option'+(smsRecType===t?" selected":"")+">"
    +esc(t)+"</option>"}).join("")+"</select>"
  +'<select id="sms-rec-status" aria-label="发送状态">'
  +["全部状态","成功","失败"].map(function(t){
    return '<option'+(smsRecStatus===t?" selected":"")+">"+t+"</option>"}).join("")
  +"</select>"
  +'<button class="btn pri" data-act="sms-rec-search">查询</button>'
  +'<button class="btn" data-act="sms-rec-clear">清空</button></div>');
if(!__fsL104736.list.length)return {__r:1,v:(__fsL104736.h+'<p class="muted">暂无符合条件的发送记录</p>')};
}
function __fsc104742(__fsL104736){
__fsL104736.h+='<div style="overflow-x:auto"><table><tr><th>时间</th><th>会员</th><th>手机号</th>'
  +"<th>内容</th><th>类型</th><th>结果</th><th>扣条数</th><th>余额</th></tr>"
  +__fsL104736.list.slice(0,30).map(function(x){
    var ok=String(x.status||"").indexOf("成功")>=0;
    return "<tr><td>"+esc(x.time||"")+"</td><td><b>"+esc(x.name||"—")+"</b></td><td>"
     +esc(maskPhone(x.phone||""))+'</td><td style="min-width:180px">'+esc(smsTextMask(x))+"</td><td>"
     +esc(x.kind||"短信")+'</td><td><span class="badge '+(ok?"b-free":"")+'"'
     +(ok?"":' style="background:#fee4e2;color:#b42318"')+">"
     +esc(x.status||"已排队")+"</span>"
     +(x.failReason?'<div class="muted">'+esc(x.failReason)+"</div>":"")
     +"</td><td>"+(x.billed||0)+"</td><td>"
     +(x.balanceAfter!=null?x.balanceAfter:"—")+"</td></tr>"}).join("")
  +"</table></div>"
  +(__fsL104736.list.length>30?'<p class="muted">只显示前 30 条，缩小查询范围看更多。</p>':"");
return {__r:1,v:(__fsL104736.h)};
}
function smsRecordsHtml(){var __fsL104736={__this:this,__args:arguments};var __hs=[__fsc104741,__fsc104742];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104736);if(__o&&__o.__r)return __o.v}}
function memberFinanceFlowHtml(){
 var led=allMemberLedger().slice().sort(function(a,b){
  return String(b.time||"")<String(a.time||"")?-1:1});
 var amt=led.reduce(function(a,x){return a+(x.amount||0)},0);
 var pts=led.reduce(function(a,x){return a+(x.points||0)},0);
 var h='<div class="card" id="memberFinanceFlow" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">财务流水明细</h3>'
  +'<span class="muted">共 '+led.length+' 条 · 金额合计 '+money(amt)
  +' · 积分合计 '+pts+' 分</span></div>';
 if(!led.length)return h+'<p class="muted">暂无财务流水</p></div>';
 h+='<div class="rep-wrap"><table class="rep-table"><tr><th>时间</th><th>会员</th>'
  +'<th>手机号</th><th>类型</th><th>金额</th><th>积分</th><th>余额</th><th>说明</th></tr>'
  +led.slice(0,100).map(function(x){
   return "<tr><td>"+esc(x.time||"")+"</td><td><b>"+esc(x.name||"—")+"</b></td><td>"
    +esc(maskPhone(x.phone||""))+"</td><td>"+esc(x.type||"")+"</td><td class=\"money\">"
    +((x.amount||0)?((x.amount>0?"+":"")+money(x.amount)):"—")+"</td><td>"
    +((x.points||0)?((x.points>0?"+":"")+x.points+" 分"):"—")+"</td><td class=\"money\">"
    +(x.balanceAfter==null?"—":money(x.balanceAfter))+"</td><td>"
    +esc(x.note||"")+"</td></tr>"}).join("")
  +"</table></div>"
  +(led.length>100?'<p class="muted">只显示最近100条。</p>':"")
  +"</div>";
 return h}
function __fsc4377(L){
L.nx=(nextLevelOf(L.m));
L.unused=((L.m.coupons||[]).filter(function(c){return !c.used}));
L.fam=(Array.isArray(L.m.familyPhones)?L.m.familyPhones:String(L.m.familyPhones||"").split(/[,，、\s]+/).filter(Boolean));
L.linked=(S.members.filter(function(x){return x.id!==L.m.id&&(L.fam.indexOf(x.phone)>=0
     ||(Array.isArray(x.familyPhones)&&x.familyPhones.indexOf(L.m.phone)>=0))}));
L.phones=([L.m.phone].concat(L.linked.map(function(x){return x.phone})));
L.linkAmt=(memberSpentBills(L.m)+L.linked.reduce(function(a,x){return a+memberSpentBills(x)},0));
L.linkCnt=((S.bills||[]).filter(function(b){return !b.voided&&(memberOwnsBill(L.m,b)||L.linked.some(function(x){return memberOwnsBill(x,b)}))}).length);
L._sr=(storeRecOf(L.m.storeId||S.currentStoreId));
}
function __fsc4378(L){
L.createStore=(L._sr?(L._sr.storeName||L._sr.name||"本店"):((S.store&&S.store.name)||"本店"));
L.linkCards=(L.linked.map(function(x){return x.cardNo||x.phone})
     .concat((L.m.cards||[]).map(function(c){return (c.name||c.kind||"卡")+(c.code?" "+c.code:"")})));
}
function __fsc4379(L){
return {__r:1,v:('<tr><td><button class="mini" data-act="member-detail" data-id="'+L.m.id+'">编辑</button>'
     +' <button class="mini red" data-act="member-del" data-id="'+L.m.id+'">删除会员</button></td><td><b>'+esc(L.m.name)+"</b></td><td>"+esc(L.m.gender||"—")+"</td><td>"+esc(maskPhone(L.m.phone))
     +'<div class="muted">'+esc(L.m.cardNo||"")+"</div></td><td>"
     +'<select data-member-level="'+L.m.id+'" aria-label="会员等级" style="min-height:38px;padding:6px 9px">'
     +existingMemberLevels().map(function(l){
       return '<option'+(l.name===L.m.level?" selected":"")+">"+esc(l.name)+"</option>"}).join("")+"</select>"
     +'</td><td class="money"><b>'+money(L.m.balance||0)+'</b></td><td class="money">'+money(Math.max(0,(L.m.balance||0)-(L.m.giftBalance||0)))+'</td><td class="money">'+money(L.m.giftBalance||0)+"</td><td>"+L.m.points+"</td><td>"
     +money(memberSpentBills(L.m))+'</td><td class="money">'+money(L.linkAmt)+"</td><td>"+L.linkCnt+" 次</td><td>"
     +(L.nx?"再消费 "+money(Math.max(0,L.nx.threshold-memberSpentBills(L.m)))+" 升"+esc(L.nx.name):"已是最高等级")
     +"</td><td>"+(L.m.birthday?esc(String(L.m.birthday).slice(-5)):"—")+"</td><td>"
     +"<button class=\"mini\" data-act=\"member-coupons\" data-id=\""+L.m.id+"\">"
     +(L.unused.length?L.unused.length+" 张未用":"发券")+"</button>"
     +"</td><td>"+esc(L.m.joinedAt||"—")+"</td><td>"+esc(L.createStore)+"</td><td>"
     +esc(L.linkCards.length?L.linkCards.join("、"):"—")
     +'</td><td><span class="badge '+(L.m.cardStatus==="正常"?"b-free":"b-res")+'">'
     +esc(L.m.cardStatus||"正常")+"</span></td></tr>")}
}
function __fsd4376(Lup,__this,__args,m){var L={__up:Lup,__this:__this,__args:__args};L.m=m;var __hs=[__fsc4377,__fsc4378,__fsc4379];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4375(L){return (function (m){return __fsd4376(L,this,arguments,m)})}
function __fsp4374(L){return ((L.pageList).map(__fsp4375(L)))}
function __fsp4373(L){return (__fsp4374(L).join(("")))}
function __fsp4372(L){return ((('<div class="mem-scroll"><table class="mem-table"><tr><th>编辑</th><th>姓名</th><th>性别</th><th>手机号 / 卡号</th><th>等级</th><th>总余额</th><th>储值余额</th><th>赠送余额</th><th>积分</th><th>累计消费</th><th>关联消费金额</th><th>关联消费次数</th><th>升级进度</th><th>生日</th><th>优惠券</th><th>办卡时间</th><th>创建门店</th><th>关联积分卡</th><th>卡状态</th></tr>') + __fsp4373(L)))}
function __fsp4371(L){return ((__fsp4372(L) + ("</table></div>")))}
function __fsp4370(L){return (((L.list.length)?__fsp4371(L):('<p class="muted" style="padding:16px 0">暂无会员</p>')))}
function __fsp4369(L){return ((('<div class="card" id="memberList" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员查询</h3>'
  +'<span class="muted">共 '+S.members.length+' 人 · 查到 '+L.list.length+' 人 · 余额合计 '
  +money(S.members.reduce(function(s,m){return s+m.balance},0))+'</span><span class="grow"></span>'
  +'<button class="btn" data-act="member-batch-coupon">批量发券</button>'+bulkBtn("member")
  +'<button class="btn" onclick="var t=document.querySelector(\'#memberList table\');if(t&&window.__tblXpPrint)window.__tblXpPrint(t)">打印</button>'
  +'</div>'
  +'<div class="row" style="margin:6px 0 6px">'
  +'<input id="mem-search" class="grow" oninput="memSearchInput(this)" placeholder="姓名 / 手机号 / 卡号" value="'+esc(memSearchQ)+'" aria-label="会员查询">'
  +'<select id="mem-level-f" aria-label="按等级筛选"><option>全部等级</option>'
  +existingMemberLevels().map(function(l){
    return '<option'+(memLevelF===l.name?" selected":"")+">"+esc(l.name)+"</option>"}).join("")+"</select>"
  +'<select id="mem-card-f" aria-label="按卡状态筛选">'
  +["全部状态","正常","挂失","冻结","注销"].map(function(s){
    return '<option'+(memCardF===s?" selected":"")+">"+s+"</option>"}).join("")+"</select>"
  +'<button class="btn pri big" data-act="member-search">查询</button>'
  +'<button class="btn" data-act="member-search-clear">清空</button></div>') + __fsp4370(L)))}
function __fsp4368(L){return ((__fsp4369(L) + (L._pages>1?'<div class="row" style="margin-top:10px;align-items:center">'
   +'<button class="btn" data-act="member-page" data-v="prev"'
   +(memPage<=1?" disabled":"")+'>上一页</button>'
   +'<span class="muted">第 '+memPage+' / '+L._pages+' 页 · 共 '+L.list.length+' 人</span>'
   +'<button class="btn" data-act="member-page" data-v="next"'
   +(memPage>=L._pages?" disabled":"")+'>下一页</button></div>':"")))}
function __fsp4367(L){return ((__fsp4368(L) + ("</div>")))}
function __fsc4380(L){
ensureMemberCfg();
L.st=(S.store);
L.jump=([["memberRecharge","储值充值","充值 · 活动 · 余额 · 流水"],
  ["memberLevels","会员等级设置","门槛 · 折扣 · 积分倍数 · 权益"],
  ["memberPromos","会员活动","双倍积分 · 充值赠送 · 生日礼 · 发券"],
  ["memberReport","会员报表","储值 · 积分 · 排行 · 流水"],
  ["memberCardQuery","会员卡查询","卡号扫码查余额积分"],
  ["memberList","会员查询","姓名/手机号/卡号 · 详情 · 会员卡"],
  ["baPick","储值调整","调整储值金额 · 退款 · 更正"],
  ["memberScheme","会员卡方案","送什么 · 启用关闭"],
  ["memberPacks","储值套餐","套餐 · 积分规则"],
  ["memberAssets","会员资产","券包 · 权益卡 · 礼品卡"],
  ["memberRfm","RFM圈人","标签画像 · 圈人发券"],
  ["memberWake","沉睡唤醒","黑名单 · 家庭企业卡"],
  ["memberBirthday","生日 · 短信","生日提醒 · 发送记录"],
  ["memberImportExport","会员导入","CSV · Excel · 模板设置"]]);
L.h=(memberRechargeHeroHtml());
L.h+=memberCardSchemeHtml();
L.h+=memberLevelsHtml();
L.h+=memberPromosHtml();
L.h+=memberPacksHtml();
L.h+=memberAssetsHtml();
L.h+=memberFinanceFlowHtml();
L.h+=memberRfmHtml();
L.h+=memberWakeHtml();
L.h+=memberReportHtml();
if(memLevelF!=="全部等级"&&!existingMemberLevels().some(function(l){return l.name===memLevelF}))memLevelF="全部等级";
L.q=(memSearchQ.trim().toLowerCase());
L.list=(S.members.filter(function(m){
  if(memLevelF!=="全部等级"&&m.level!==memLevelF)return false;
  if(memCardF!=="全部状态"&&m.cardStatus!==memCardF)return false;
  if(!L.q)return true;
  return m.name.toLowerCase().indexOf(L.q)>=0||String(m.phone).indexOf(L.q)>=0
   ||(m.cardNo||"").toLowerCase().indexOf(L.q)>=0}));
L.h+=memberCardQueryHtml();
L._pages=(Math.max(1,Math.ceil(L.list.length/MEM_PAGE_SIZE)));
if(memPage>L._pages)memPage=L._pages;
if(memPage<1)memPage=1;
L.pageList=(L.list.slice((memPage-1)*MEM_PAGE_SIZE,memPage*MEM_PAGE_SIZE));
void((L.h += __fsp4367(L)));
}
function __fsc4381(L){
L.h+='<div class="card" id="memberAdd"><h3>手动新增会员（开卡）</h3>'
  +'<div class="mp-form" style="margin-top:0">'
  +'<label class="f"><span>姓名</span><input id="mb-name" placeholder="姓名"></label>'
  +'<label class="f"><span style="color:#d92d20;font-weight:700">手机号 *</span><input id="mb-phone" placeholder="手机号（与卡号至少填一项）"></label>'
  +'<label class="f"><span>等级</span><select id="mb-level" aria-label="会员等级">'
  +memberLevelsSorted().map(function(l){return "<option>"+esc(l.name)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>开卡渠道</span><select id="mb-channel">'
  +MEM_CHANNELS.map(function(c){return "<option>"+c+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>卡类型</span><select id="mb-cardtype">'
  +"<option>个人卡</option><option>家庭卡</option><option>企业卡</option></select></label>"
  +'<label class="f"><span>企业/家庭名称</span><input id="mb-company" placeholder="企业卡填公司名"></label>'
  +pickChecks("mb-family","副卡（选会员）",(S.members||[]).map(function(m){return [m.phone,m.name+" "+m.phone]}),"",true)
  +pickChecks("mb-tags","标签",tagPickOpts().slice(1).map(function(o){return o[0]}),"",true)
  +'<label class="f"><span>推荐人手机号（拉新/分销）</span><input id="mb-inviter" placeholder=""></label>'
  +'<label class="f"><span>生日</span><input id="mb-birthday" type="date" aria-label="生日"></label>'
  +'<label class="f"><span>会员价分组</span><select id="mb-mpgroup" aria-label="会员价分组">'+mpGroupOptions("")+'</select></label>'
  +'<label class="f"><span style="color:#d92d20;font-weight:700">会员卡号 *</span><input id="mb-card" placeholder="六位数字，不填自动生成（100001起）"></label>'
   +commissionFieldHtml("mb-commission")
 +'<label class="f"><span>性别</span><select id="mb-gender" aria-label="性别"><option>男</option><option>女</option></select></label>'
  +'<label class="f"><span>开卡费（元）</span><input id="mb-cardfee" type="number" min="0" step="0.01" placeholder="0" value="'+((memberLevelsSorted()[0]||{}).cardFee||"")+'"></label>'
  +'<label class="f"><span>支付方式</span><select id="mb-paymethod" aria-label="支付方式">'+payMethodOptionsHtml()+'</select></label>'
  +'<label class="f"><span>地址</span><input id="mb-address" placeholder="地址（可不填）" autocomplete="off"></label>'
  +'<label class="f"><span>备注</span><input id="mb-note" placeholder="备注（可不填）" autocomplete="off"></label>'
  +"</div>"
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="member-add">开卡添加会员 <small>Ctrl+Shift+A</small></button>'
  +'<span class="muted">启用中的会员卡方案赠送自动到账</span></div></div>';
L.h+=memberBirthdaySmsHtml();
L.h+=memberImportExportHtml();
return {__r:1,v:(L.h)}
}
function vMembers(){var L={__this:this,__args:arguments};var __hs=[__fsc4380,__fsc4381];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
