/* split-deep2: modules/cashier/23-actions-d.js 第1322-1990行 (part 3/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：客情短信模块动作（原 switch 内分支原样搬出） */
function handleCustSmsAct(act,el,id,ctx,t,e){
 switch(act){
  case "sms-checkout-toggle":{S.settings.smsCheckout=el.checked;save();toast(el.checked?"结账短信已开，会员结账后自动发送":"结账短信已关");break}
  case "sms-open":{var n=parseInt(el.getAttribute("data-v"),10)||0,pr=parseFloat(el.getAttribute("data-price"))||0;
    if(n>0){if(!Array.isArray(S.smsApplications))S.smsApplications=[];
     S.smsApplications.unshift({id:uid("smsapp"),count:n,price:pr,unit:0.08,channel:"商家申请（真支付未接通）",status:"待总部开通",time:new Date().toISOString().slice(0,16).replace("T"," ")});
     save();render();
     showModal("<h2>短信套餐申请已提交</h2>"
      +'<p>真支付未接通，这次<b>没有加额度</b>。申请：'+n+' 条 · '+pr+'。</p>'
      +'<p class="muted">请线下付款后联系总部/服务商，由总部开通加额度；开通前剩余短信不变。</p>'
      +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}break}
case "douyin-save":{
   S.douyin={appId:$("#dy-appid").value.trim(),secret:($("#dy-secret").value.trim()||(S.douyin&&S.douyin.secret)||""),
    account:$("#dy-account").value.trim(),publishTime:$("#dy-time").value||"11:30",
    template:$("#dy-template").value.trim(),coupon:parseFloat($("#dy-coupon").value)||0,
    autoPublish:$("#dy-auto").checked,autoActivity:$("#dy-act").checked,
    leads:$("#dy-leads").checked};
   render();toast("抖音配置已保存");break}
 case "douyin-publish":{
   var title=(S.douyin.template||"").replace("{店名}",S.store.name);
   S.douyinQueue.unshift({time:today()+" "+nowT(),title:title,status:"待发布（预留接口）"});
   log("抖音发布队列",title);render();
   toast("宣传视频已记入本机队列（抖音未接通，未发布）");break}
 case "douyin-activity":{
   S.douyinQueue.unshift({time:today()+" "+nowT(),
    title:"自动活动：新客券 "+S.douyin.coupon+" + 团购引流",status:"待上线（预留接口）"});
   log("抖音自动活动","新客券"+S.douyin.coupon);render();
   toast("抖音活动已记入本机队列（抖音未接通，未上线）");break}
 case "wechat-save":S.wechat.miniAppId=$("#wx-mini-id").value.trim();
   if($("#wx-mini-secret").value.trim())S.wechat.miniSecret=$("#wx-mini-secret").value.trim();
   S.wechat.mpAppId=$("#wx-mp-id").value.trim();
   if($("#wx-mp-secret").value.trim())S.wechat.mpSecret=$("#wx-mp-secret").value.trim();
   if($("#wx-mp-token").value.trim())S.wechat.mpToken=$("#wx-mp-token").value.trim();
   S.wechat.tplOrder=$("#wx-tpl-order").value.trim();
   S.wechat.tplPay=$("#wx-tpl-pay").value.trim();
   S.wechat.tplMember=$("#wx-tpl-member").value.trim();
   S.wechat.tplQueue=$("#wx-tpl-queue").value.trim();
   log("微信对接配置","已保存");render();toast("微信对接配置已保存");break;
 case "wechat-test":{var w=S.wechat,items=[
    ["小程序 AppID",/^wx[0-9a-f]{16}$/i.test(w.miniAppId)],
    ["小程序密钥",w.miniSecret.length>=16],
    ["公众号 AppID",/^wx[0-9a-f]{16}$/i.test(w.mpAppId)],
    ["公众号密钥",w.mpSecret.length>=16],
    ["服务器 Token",!!w.mpToken],
    ["消息模板 ID",!!(w.tplOrder&&w.tplPay&&w.tplMember&&w.tplQueue)]];
   var okN=items.filter(function(x){return x[1]}).length;
   showModal("<h2>微信对接</h2>"
    +items.map(function(x){return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="grow">'
      +x[0]+'</span><span class="badge '+(x[1]?"b-free":"b-busy")+'">'+(x[1]?"已配置":"未配置")+"</span></div>"}).join("")
    +'<p class="muted">完整度 '+okN+" / "+items.length
    +"。全部填好后，正式版服务器即可开通扫码点餐、会员与模板推送。</p>"
    +'<div class="foot"><button class="btn pri" data-act="close">关闭</button></div>');break}
 case "wechat-push":{var kind=el.getAttribute("data-kind");
   S.wechat.pushLog.unshift({t:nowT(),kind:kind});
   S.wechat.pushLog=S.wechat.pushLog.slice(0,50);
   log("微信模板推送",kind);save();
   toast(kind+"通知已记入本机队列（微信未接通，未发送）");render();break}
case "wecom-save":{if(!S.mktExtra)S.mktExtra={};
S.mktExtra.wecomCorp=$("#wecom-corp").value.trim();
S.mktExtra.wecomAgent=$("#wecom-agent").value.trim();
S.mktExtra.wecomGroup=$("#wecom-group").value.trim();
S.mktExtra.wecomWelcome=$("#wecom-welcome").checked;
S.mktExtra.wecomTag=$("#wecom-tag").checked;
save();render();revealId("mktWecom");toast("企微设置已保存（企业微信未授权）");break}
case "sms-marketing-send":{ensureMemberCfg();ensureSmsAccount();
if(!S.mktExtra)S.mktExtra={};
var smText=$("#smsm-text").value.trim();
if(!smText){toast("填短信内容");var _smt=$("#smsm-text");if(_smt)_smt.focus();break}
S.mktExtra.smsText=smText;
var smAud=$("#smsm-aud").value;
var smTgts=(smAud==="all"?S.members
 :S.members.filter(function(m){return m.level===smAud.slice(6)}))
 .filter(function(m){return m.phone});
smTgts.forEach(function(m){
 S.smsQueue.unshift({id:uid("sms"),time:today()+" "+nowT(),phone:m.phone,
  text:smText,status:"待发送（短信未接通）"})});
if(!smTgts.length){toast("这个人群没有可发短信的会员");break}
save();render();revealId("mktWecom");
toast("已排 "+smTgts.length+" 条营销短信（短信通道未接通，待发送）");break}
 case "sms-phone-add":{var raw=($("#sms-add-phone")||{}).value||"";
   var parts=raw.split(/[\s,，;；]+/).filter(Boolean),added=0,bad=[];
   parts.forEach(function(x){var ph=x.replace(/-/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
    if(!/^1[3-9]\d{9}$/.test(ph)){bad.push(x);return}
    if(_smsExtraPhones.indexOf(ph)<0){_smsExtraPhones.push(ph);added++}});
   render();revealId("memberSms");
   toast(added?"已添加 "+added+" 个手机号":"没有添加"+(bad.length?"，号码不对："+bad.join(" "):"（重复或为空）"));break}
 case "sms-phone-del":{_smsExtraPhones=_smsExtraPhones.filter(function(x){return x!==el.getAttribute("data-v")});
   render();revealId("memberSms");break}
 case "sms-tpl-save":{
   $$(".sms-tpl").forEach(function(inp){
     var ti=parseInt(inp.getAttribute("data-i"),10);
     if(S.smsTemplates[ti])S.smsTemplates[ti].text=inp.value.trim()});
   save();toast("短信模板已保存");break}
 case "cust-add":{
  ensureReserveCfg();
  var cn=$("#cf-name").value.trim();if(!cn){toast("填客户姓名");break}
  S.custFiles.unshift({id:uid("cf"),name:cn,phone:$("#cf-phone").value.trim(),
   company:$("#cf-company").value.trim(),title:$("#cf-title").value.trim(),
   level:$("#cf-level").value,tags:$("#cf-tags").value.trim(),
   anniversary:$("#cf-ann").value.trim(),taboo:$("#cf-taboo").value.trim(),
   pref:$("#cf-pref").value.trim(),owner:$("#cf-owner").value.trim()||"店长",
   source:$("#cf-source").value,credit:parseInt($("#cf-credit").value,10)||90,
   noShow:0,cancelCount:0,visitCount:0,totalSpent:0,risk:"正常",
   lastVisit:"",lastFollow:""});
  render();toast("客户档案已保存："+cn);break}
 case "cust-book":{
  ensureReserveCfg();
  var cb=S.custFiles.filter(function(x){return x.id===id})[0];if(!cb)break;
  rvDraftForm=Object.assign({},rvDraftForm||{},{name:cb.name,phone:cb.phone,
   sales:cb.owner,note:cb.pref||"",sign:cb.company||"",date:resDate});
  closeModal();preOrderCtx=null;view="reserve";render();
  var nb=document.getElementById("resNew");
  if(nb)nb.scrollIntoView({behavior:"smooth",block:"start"});
  toast(cb.name+" 订座：填时间人数桌台，可预点菜");break}
 case "cust-follow":{
  ensureReserveCfg();
  var cf2=S.custFiles.filter(function(x){return x.id===id})[0];if(!cf2)break;
  cf2.lastFollow=today();
  S.reserveTasks.unshift({id:uid("rt"),title:"回访"+cf2.name+"（"+cf2.level+"，偏好 "
   +(cf2.pref||"—")+"）邀约订座",type:custRiskLabel(cf2)[0]==="正常"?"回访":"风控回访",
   cust:cf2.name,due:today(),owner:cf2.owner,priority:"高",done:false});
  render();toast("已生成 "+cf2.name+" 跟进任务，归属 "+cf2.owner);break}
 case "cust-sms":{
  ensureReserveCfg();
  var cs2=S.custFiles.filter(function(x){return x.id===id})[0];if(!cs2)break;
  smsEnqueue({time:today()+" "+nowT(),phone:cs2.phone||"未留电话",name:cs2.name,
   text:cs2.name+"您好，"+(S.store.name||"本店")+"为您留了靠窗/包间好位置，"
    +"近期订座报手机号优先安排，恭候光临。",kind:"客情邀约",status:"已加入发送队列"});
  cs2.lastFollow=today();render();toast("邀约短信已加入队列："+cs2.name);break}
 case "cust-black":case "cust-unblack":{
  ensureReserveCfg();
  var ck=S.custFiles.filter(function(x){return x.id===id})[0];if(!ck)break;
  if(act==="cust-black"){ck.risk="黑名单";
   S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),cust:ck.name,phone:ck.phone,
    type:"手动拉黑",detail:"信用 "+ck.credit+" 分，爽约 "+ck.noShow+" 次",
    action:"订座必须先收押金"});
   toast(ck.name+" 已拉黑，订座必须先收押金")}
  else{ck.risk="正常";if(ck.credit<S.reserveCfg.creditMin)ck.credit=S.reserveCfg.creditMin;
   ck.noShow=0;toast(ck.name+" 已解除黑名单，信用分恢复到 "+ck.credit)}
  render();break}
 case "cust-reclaim":{
  ensureReserveCfg();
  var leaver=$("#cf-leaver").value.trim(),receiver=$("#cf-receiver").value.trim()||"店长";
  if(!leaver){toast("填离职员工姓名");break}
  var nC=0,nR=0,nT=0;
  S.custFiles.forEach(function(c){if(c.owner===leaver){c.owner=receiver;nC++}});
  S.reservations.forEach(function(r){
   if(r.sales===leaver&&r.status==="待到店"){r.sales=receiver;nR++}});
  S.reserveTasks.forEach(function(t){
   if(t.owner===leaver&&!t.done){t.owner=receiver;nT++}});
  var detail="客户"+nC+"位 · 待到店预订"+nR+"单 · 任务"+nT+"条";
  S.reclaimLogs.unshift({id:uid("rc"),time:today()+" "+nowT(),leaver:leaver,
   receiver:receiver,count:nC,detail:detail});
  log("客户资源回收",leaver+" -> "+receiver+" "+detail);
  render();toast("已回收 "+leaver+" 的资源到 "+receiver+"："+detail);break}
 case "sms-recharge":
   smsRechargeModal(parseInt(el.getAttribute("data-count"),10)||0,
    parseFloat(el.getAttribute("data-amount"))||0);break;
 case "sms-recharge-custom":{var sc=parseInt(($("#sms-custom-count")||{}).value,10)||0;
   if(sc<10){toast("自定义充值至少填 10 条");break}
   smsRechargeModal(sc,Math.round(sc*10)/100);break}
 case "sms-recharge-do":{var sa=ensureSmsAccount();
   var sCount=parseInt(el.getAttribute("data-count"),10)||0;
   var sAmt=parseFloat(el.getAttribute("data-amount"))||0;
   var sPay=($("#sms-pay-method")||{}).value||"微信";
   if(sCount<=0){toast("充值条数不对");break}
   if(!Array.isArray(S.smsApplications))S.smsApplications=[];
    S.smsApplications.unshift({id:uid("smsapp"),count:sCount,price:sAmt,unit:0.08,
     channel:"商家申请（真支付未接通·线下"+sPay+"）",status:"待总部开通",
     time:today()+" "+nowT()});
    log("短信开通申请",sCount+" 条 "+money(sAmt)+" 线下"+sPay+"，待总部开通，剩余 "+sa.balance+" 条");
    save();view="system";render();
    showModal("<h2>短信充值申请已提交</h2>"
     +'<p>真支付未接通，这次<b>没有加额度</b>。申请：'+sCount+' 条 · '+money(sAmt)+'。</p>'
     +'<p class="muted">请线下用'+esc(sPay)+'付款后联系总部/服务商，由总部开通加额度；开通前剩余 '+sa.balance+' 条不变。</p>'
     +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>');break}
 case "rfm-seg":memSegSel=id||"全部";render();break;
 case "rfm-coupon":{ensureMemberCfg();
   var rcN=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)}).length;
   showModal("<h2>给「"+esc(memSegSel)+"」发券（"+rcN+" 人）</h2>"
    +'<div class="cols"><label class="f"><span>券金额（元）</span>'
    +'<input id="rfm-amt" type="number" min="0" value="15"></label>'
    +'<label class="f"><span>使用门槛（元）</span>'
    +'<input id="rfm-th" type="number" min="0" value="100"></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rfm-coupon-do">确认发券</button></div>');break}
 case "rfm-coupon-do":{ensureMemberCfg();
   var rcAmt=parseFloat(($("#rfm-amt")||{}).value)||0;
   var rcTh=parseFloat(($("#rfm-th")||{}).value)||0;
   if(rcAmt<=0){toast("填发券金额");break}
   var rcTargets=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)});
   rcTargets.forEach(function(m){
    issueCouponTo(m,{name:"圈人券 满"+rcTh+"减"+rcAmt,
     amount:rcAmt,threshold:rcTh},"RFM圈人")});
   log("RFM发券",memSegSel+" "+rcTargets.length+"人 满"+rcTh+"减"+rcAmt);
   closeModal();render();
   toast("已给「"+memSegSel+"」"+rcTargets.length+" 位会员发券");break}
 case "rfm-sms":{ensureMemberCfg();
   var rsN0=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)}).length;
   showModal("<h2>给「"+esc(memSegSel)+"」发短信（"+rsN0+" 人）</h2>"
    +'<label class="f"><span>短信内容（{姓名} {店名} 自动替换）</span>'
    +'<textarea id="rfm-sms-text" rows="3">{姓名}，{店名}为您准备了专属优惠，欢迎到店。</textarea></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rfm-sms-do">确认发送</button></div>');break}
 case "rfm-sms-do":{ensureMemberCfg();
   var rsText=($("#rfm-sms-text")||{}).value||"";
   if(!rsText.trim()){toast("填短信内容");break}
   var rsTargets=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)});
   var rsN=sendMemberSms(rsTargets,rsText,"RFM圈人");
   closeModal();render();
   toast(rsN?"短信已进入发送队列 "+rsN+" / "+rsTargets.length+" 条（短信未接通，待发送），记录在会员短信里":"手机号不对或短信余额不足，看会员短信记录");break}
 case "wake-save":{ensureMemberCfg();
   S.memberRules.wakeDays=parseInt(($("#wk-days")||{}).value,10)||30;
   S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
   S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0;
   render();toast("沉睡唤醒设置已保存");break}
 case "wake-coupon":{ensureMemberCfg();
   if($("#wk-days")){S.memberRules.wakeDays=parseInt($("#wk-days").value,10)||30;
    S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
    S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0}
   var wkDays=S.memberRules.wakeDays||30;
   var wkTargets=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&memDaysSince(memBillStats(m).last||m.joinedAt)>=wkDays});
   if(!wkTargets.length){render();revealId("memberWake");
    toast("没有符合天数的沉睡会员（"+wkDays+" 天没来）");break}
   var _wkName="沉睡唤醒券 满"+(S.memberRules.wakeCouponTh||0)
     +"减"+(S.memberRules.wakeCouponAmt||0),_wkNew=0,_wkSkip=0;
   wkTargets.forEach(function(m){
    if((m.coupons||[]).some(function(c){return !c.used&&c.name===_wkName})){_wkSkip++;return}
    issueCouponTo(m,{name:_wkName,
     amount:S.memberRules.wakeCouponAmt||0,
     threshold:S.memberRules.wakeCouponTh||0},"沉睡唤醒");_wkNew++});
   log("沉睡唤醒发券",_wkNew+"人");
   render();revealId("memberWake");
   toast("唤醒券新发 "+_wkNew+" 人"+(_wkSkip?"，已有未用唤醒券跳过 "+_wkSkip+" 人":""));break}
 case "wake-sms":{ensureMemberCfg();
   if($("#wk-days")){S.memberRules.wakeDays=parseInt($("#wk-days").value,10)||30;
    S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
    S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0}
   var wsDays=S.memberRules.wakeDays||30;
   var wsTargets=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&memDaysSince(memBillStats(m).last||m.joinedAt)>=wsDays});
   var wsText="{姓名}，{店名}想您了：唤醒券满"+(S.memberRules.wakeCouponTh||0)
    +"减"+(S.memberRules.wakeCouponAmt||0)+"已到账，回来尝尝新菜。";
   if(!wsTargets.length){render();revealId("memberWake");
    toast("没有符合天数的沉睡会员（"+wsDays+" 天没来）");break}
   var wsN=sendMemberSms(wsTargets,wsText,"沉睡唤醒");
   render();revealId("memberWake");
   toast(wsN?"唤醒短信已进入发送队列 "+wsN+" / "+wsTargets.length+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");break}
 case "sms-rec-search":smsRecQ=($("#sms-rec-q")||{}).value||"";
   smsRecType=($("#sms-rec-type")||{}).value||"全部类型";
   smsRecStatus=($("#sms-rec-status")||{}).value||"全部状态";
   render();
   var sre=document.getElementById("memberSms");
   if(sre)sre.scrollIntoView({behavior:"smooth",block:"start"});break;
 case "sms-rec-clear":smsRecQ="";smsRecType="全部类型";smsRecStatus="全部状态";
   render();break;
 case "sm-switch":salesMgrSel=($("#sm-sel")||{}).value||"";render();
   var sme=document.getElementById("resSalesMgr");
   if(sme)sme.scrollIntoView({block:"start"});break;
 case "sm-target-save":{ensureReserveCfg();
   var smMe=salesMgrCurrent();
   var smT=parseFloat(($("#sm-target")||{}).value)||0;
   var smRow=S.salesTargets.filter(function(x){return x.name===smMe})[0];
   if(smRow)smRow.target=smT;
   else S.salesTargets.push({name:smMe,target:smT});
   log("销售经理目标",smMe+" 月目标 "+smT);
   save();render();toast(smMe+" 月目标已保存 "+money(smT)+"，业绩完成率已刷新");break}
 case "sm-invite":{ensureReserveCfg();
   var siMe=salesMgrCurrent();
   var siCust=S.custFiles.filter(function(c){
    return c.owner===siMe&&custRiskLabel(c)[0]!=="黑名单"});
   siCust.forEach(function(c){
    smsEnqueue({time:today()+" "+nowT(),phone:c.phone,name:c.name,
     text:c.name+"您好，我是"+S.store.name+"销售经理"+siMe
      +"，为您留了包间优惠，欢迎订座，偏好已按"+(c.pref||"您的习惯")+"安排。",
     kind:"销售邀约"});
    S.inviteLogs.unshift({id:uid("iv"),cust:c.name,event:"销售邀约",
     date:today(),time:nowT(),table:"",template:"邀约",status:"已发送",by:siMe});
    c.lastFollow=today()});
   log("销售邀约",siMe+" 邀约名下客户 "+siCust.length+" 位");
   save();render();toast("已邀约名下 "+siCust.length+" 位客户，短信进发送记录");break}
 case "sm-follow":{ensureReserveCfg();
   var sfMe=salesMgrCurrent(),sfN=0;
   S.custFiles.filter(function(c){return c.owner===sfMe}).forEach(function(c){
    var gap=c.lastVisit?Math.floor((new Date()-new Date(c.lastVisit))/86400000):99;
    if(gap>=7||c.anniversary){
     S.reserveTasks.unshift({id:uid("rt"),
      title:"回访"+c.name+(c.anniversary?"（纪念日"+c.anniversary+"）":"（"+gap+"天未到店）"),
      type:"回访",cust:c.name,due:today(),owner:sfMe,priority:"普通",done:false});
     sfN++}});
   save();render();toast("已生成 "+sfN+" 条回访任务");break}
 case "sm-reclaim":{ensureReserveCfg();
   var srMe=salesMgrCurrent();
   var others=salesManagers().filter(function(n){return n!==srMe});
   showModal("<h2>离职回收 · "+esc(srMe)+"</h2>"
    +'<p class="muted">名下客户、待到店预订、未完成任务转给接收销售经理。</p>'
    +'<label class="f"><span>接收人</span><select id="sm-receiver">'
    +others.map(function(n){return "<option>"+esc(n)+"</option>"}).join("")
    +'</select></label><div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="sm-reclaim-do">确认回收转出</button></div>');break}
 case "sm-reclaim-do":{ensureReserveCfg();
   var srdMe=salesMgrCurrent(),srdTo=($("#sm-receiver")||{}).value||"";
   if(!srdTo){toast("选接收人");break}
   var srdC=0,srdR=0,srdT=0;
   S.custFiles.forEach(function(c){if(c.owner===srdMe){c.owner=srdTo;srdC++}});
   S.reservations.forEach(function(r){
    if(r.sales===srdMe&&r.status==="待到店"){r.sales=srdTo;srdR++}});
   S.reserveTasks.forEach(function(t){
    if(t.owner===srdMe&&!t.done){t.owner=srdTo;srdT++}});
   S.reclaimLogs.unshift({id:uid("rc"),time:today()+" "+nowT(),
    leaver:srdMe,receiver:srdTo,count:srdC,
    detail:"客户"+srdC+"位 · 待到店预订"+srdR+"单 · 任务"+srdT+"条"});
   log("销售离职回收",srdMe+" → "+srdTo+" 客户"+srdC);
   salesMgrSel=srdTo;closeModal();save();render();
   toast("已回收转出：客户"+srdC+"位、预订"+srdR+"单、任务"+srdT+"条 → "+srdTo);break}
 }
}
/* 巨型事件分发拆分第二轮：云端集团商户模块动作（原 switch 内分支原样搬出） */
function handleCloudGroupAct(act,el,id,ctx,t,e){
 switch(act){
 case "apply-open":{var at=el.getAttribute("data-t");if(at)applyType=at;
   applyDoneId="";view="apply";curTable=null;mergeMode="";mergeSel=[];
   try{history.replaceState(null,"","#apply")}catch(e2){}
   render();viewTop();break}
 case "merchant-login":merchantLogin();break;
 case "merchant-account":{
   var mx=merchantLoggedStore();if(!mx){render();break}
   showModal("<h2>商户账号</h2>"
    +'<div class="info-grid">'
    +'<div><span>门店</span><b>'+esc(mx.storeName)+'</b></div>'
    +'<div><span>商户ID</span><b>'+esc(mx.merchantId)+'</b></div>'
    +'<div><span>账号</span><b>'+esc(mx.account)+'</b></div>'
    +'<div><span>到期</span><b>'+(isTestStore(mx)?"永不过期":esc(mx.expire||"—"))+'</b></div></div>'
    +(testMode?'<p class="muted">测试店演示数据，和真实门店完全隔离。</p>':"")
    +(maintActive()?'<p class="muted">平台维护中 · '+esc(maintSession.operator||"罗夏")
      +' · 剩余 '+maintMinutesLeft()+' 分钟 · 已记操作日志</p>':"")
    +'<div class="row" style="margin-top:14px"><span>登录人</span>'
    +'<span class="lp-preview" style="margin:0;padding:8px 14px">'
    +loginChipInner(loginProfile()||{},loginPersonName())+'</span>'
    +(window._mustChangePass?"":'<button class="btn" data-act="login-profile">设置名字 / 头像 / 表情</button>')+'</div>'
    +'<h3 style="margin:18px 0 10px">修改登录密码</h3>'
    +'<label class="f"><span>当前密码</span><input id="mp-old" type="password" autocomplete="current-password"></label>'
    +'<label class="f"><span>新密码（至少 6 位）</span><input id="mp-new" type="password" autocomplete="new-password"></label>'
    +'<label class="f"><span>再输一次新密码</span><input id="mp-new2" type="password" autocomplete="new-password"></label>'
    +'<div class="foot"><span class="grow"></span>'
    +(window._mustChangePass?'<span class="muted">先改默认密码，改完自动关闭</span>'
      :'<button class="btn" data-act="close">关闭</button>')
    +'<button class="btn pri big" data-act="merchant-pass-save">保存新密码</button></div>');
   break}
 case "merchant-pass-save":{
   if(testMode){toast("测试账号密码固定，不能改");break}
   if(maintActive()){toast("平台维护中不能改商户密码");break}
   var mp=merchantLoggedStore();if(!mp){closeModal();render();break}
   var oldPw=$("#mp-old").value,newPw=$("#mp-new").value,newPw2=$("#mp-new2").value;
   if(!merchantPassVerify(String(mp.merchantId),oldPw,mp.passHash)){
    toast("当前密码不对");$("#mp-old").focus();break}
   if(newPw.length<6){toast("新密码至少 6 位");$("#mp-new").focus();break}
   if(newPw!==newPw2){toast("两次新密码不一样");$("#mp-new2").focus();break}
   if(newPw===oldPw||merchantPassVerify(String(mp.merchantId),newPw,"h:fc83f5dc")){toast("新密码不能用默认密码");break}
   mp.passHash=merchantPassHash(String(mp.merchantId),newPw);mp.passChanged=1;delete mp._defaultPass;window._mustChangePass=0;
   log("商户改密码",mp.storeName+" 商户ID "+mp.merchantId);
   flushSave();closeModal();toast("登录密码已修改，下次登录用新密码");break}
 case "merchant-logout-confirm":{
   var mc=merchantLoggedStore();if(!mc){render();break}
   showModal('<div class="logout-card"><div class="logout-seal" aria-hidden="true">点</div>'
    +"<h2>退出系统？</h2>"
    +'<p class="logout-sub">'+((rememberedFill()||{}).pw
     ?"退出后回到商户登录页，账号密码已填好，点「登录」就能进来。"
     :"退出后回到商户登录页，输入商户ID、账号和密码就能进来。")+'</p>'
    +'<div class="logout-info"><div><span>门店</span><b>'+esc(mc.storeName)+'</b></div>'
    +'<div><span>商户ID</span><b>'+esc(mc.merchantId)+'</b></div>'
    +'<div><span>账号</span><b>'+esc(mc.account)+'</b></div></div>'
    +'<p class="logout-safe">✓ 营业数据保存在本机，退出不会丢</p>'
    +'<button class="btn big" data-act="upgrade-open" style="width:100%;min-height:56px;font-size:17px;border-radius:16px;margin:0 0 12px;background:#fff;color:#b8860b;border:1.5px solid #c9a86a;font-weight:900">点我升级</button>'
    +'<div class="logout-actions"><button class="btn pri big" data-act="close">继续营业</button>'
    +'<button class="btn danger big" data-act="merchant-logout">确认退出</button></div></div>');
   break}
 case "merchant-logout":{
   _rolePreview=null;
   var ml=merchantLoggedStore();
   if(maintActive()){
    log("平台维护退出",(maintSession.operator||"罗夏")+" 退出维护"
     +(ml?" · "+ml.storeName+" 商户ID "+ml.merchantId:""));
    opLog(maintSession.operator||"罗夏","平台总账号","退出","—",0,"平台维护退出，商户可见");
    setMaintSession(null);setMerchantSession(null);loginSetup=null;loginErr="";
    closeModal();view="home";render();viewTop();
    toast("已退出平台维护");break}
   if(ml){log(testMode?"测试账号退出":"商户退出",ml.storeName+" 商户ID "+ml.merchantId);
    opLog(loginPersonName()||ml.account||"商户",testMode?"测试账号":"商户","退出","—",0,
     testMode?"测试账号退出测试店":"商户退出登录")}
   setMerchantSession(null);loginSetup=null;loginErr="";
   if(testMode){
    (async function(){try{await flushSaveDone()}catch(e){}
     try{sessionStorage.removeItem("dscj_test_mode")}catch(e){}
     location.reload()})();break}
   closeModal();view="home";render();viewTop();
   toast("已退出系统");break}
 case "apply-type":captureApplyDraft();applyType=el.getAttribute("data-t");render();break;
 case "apply-submit":{
   if(applySubmitting){toast("正在提交到云端…");break}
   captureApplyDraft();var ad=applyDraft;
   var aphone=String(ad.phone||"").replace(/\D/g,"");
   if(!/^1\d{10}$/.test(aphone)){toast("请填正确的 手机号");
    var apf=$("#ap-phone");if(apf)apf.focus();break}
   if(!String(ad.name||"").trim()){toast(applyType==="group"?"请填集团名称":"请填门店名称");break}
   if(!String(ad.city||"").trim()){toast("请填城市");break}
   var acnt=parseInt(ad.storeCount,10);
   if(!acnt||acnt<1){toast("请填门店数");break}
   if(!String(ad.contact||"").trim()){toast("请填联系人");break}
   var adup=applyRecords().filter(function(r){
    return (r.status==="pending"||r.status==="local")
    &&r.phone===aphone&&r.type===applyType&&r.name===ad.name.trim()})[0];
   if(adup&&adup.cloud){applyDoneId=adup.id;render();viewTop();
    toast("这条申请已经提交过了，正在待审核");break}
   var arec=adup||{id:uid("ap"),
    code:"SQ"+localToday().slice(5).replace("-","")+String(Math.floor(1000+Math.random()*9000)),
    type:applyType,phone:aphone,name:ad.name.trim(),city:ad.city.trim(),
    storeCount:acnt,mode:ad.mode||"中餐",contact:ad.contact.trim(),
    note:String(ad.note||"").trim(),status:"local",cloud:false,
    createdAt:localToday()+" "+nowT()};
   if(!adup)applyRecords().unshift(arec);
   else{arec.city=ad.city.trim();arec.storeCount=acnt;
    arec.mode=ad.mode||"中餐";arec.contact=ad.contact.trim();
    arec.note=String(ad.note||"").trim()}
   log("申请开通",applyTypeName(arec.type)+" "+arec.name+" "+arec.phone);
   flushSave();applySubmitting=true;toast("正在提交到云端…");
   cloudReq("/api/applications",{method:"POST",auth:false,body:{
    type:arec.type,phone:arec.phone,name:arec.name,city:arec.city,
    store_count:arec.storeCount,business_type:arec.mode,contact:arec.contact}})
   .then(function(d){applySubmitting=false;arec.cloud=true;
    if(d.id)arec.code=d.id;arec.status=d.status||"pending";
    applyDoneId=arec.id;applyDraft={};flushSave();render();viewTop();
    toast("已提交 · 待审核，申请编号 "+arec.code)})
   .catch(function(){applySubmitting=false;arec.cloud=false;arec.status="local";
    applyDoneId=arec.id;flushSave();render();viewTop();
    toast("云端连接失败，未提交到云端，已保存在本机")});
   break}
 case "apply-status":{
   var sph=String(($("#ap-status-phone")||{}).value||"").replace(/\D/g,"");
   cloudStatusPhone=sph;
   if(!/^1\d{10}$/.test(sph)){toast("请填正确的 手机号");break}
   cloudApplyMsg="正在查…";cloudApplyItems=null;render();
   cloudReq("/api/applications/status?phone="+encodeURIComponent(sph),{auth:false})
   .then(function(d){cloudApplyItems=d.items||[];
    cloudApplyMsg=cloudApplyItems.length?"":"云端没有这个手机号的申请";render()})
   .catch(function(){var local=applyRecords().filter(function(r){
     return r.phone===sph});
    cloudApplyItems=null;
    cloudApplyMsg=local.length
     ?"云端连接失败；本机有 "+local.length+" 条该手机号申请（见下方记录，未提交的点重新提交）"
     :"云端连接失败，本机也没有这个手机号的申请";
    render();toast(cloudApplyMsg)});
   break}
 case "cloud-login":{
   var cph=String(($("#cloud-login-phone")||{}).value||"").trim(),
    cpw=($("#cloud-login-pass")||{}).value||"";
   var _clCard=el.closest?el.closest(".card"):null,
    _clMsg=_clCard?_clCard.querySelector(".cloud-login-msg"):null;
   var _clSet=function(txt,color){if(_clMsg){_clMsg.textContent=txt;_clMsg.style.color=color||""}toast(txt)};
   if(!/^1\d{10}$/.test(cph)){_clSet("请填正确的手机号","#c0392b");break}
   if(!cpw){_clSet("请填密码","#c0392b");break}
   if(el.disabled)break;
   el.disabled=true;el.textContent="登录中…";
   _clSet("正在云端登录…","#8a6d2f");
   var _clDone=function(){el.disabled=false;el.textContent="云端登录"};
   var _clTry=function(){
    var req=cloudReq("/api/login",{method:"POST",auth:false,
     body:{phone:cph,password:cpw,device_id:cloudDeviceId()}});
    var timer=new Promise(function(_,rej){
     setTimeout(function(){rej(new Error("timeout"))},30000)});
    return Promise.race([req,timer])};
   _clTry().catch(function(err){
    if(err&&err.message==="bad_credentials")throw err;
    _clSet("网络慢，正在自动重试一次…","#8a6d2f");
    return _clTry()})
   .then(function(d){_clDone();
    try{localStorage.setItem("dscj_cloud_token",d.token||"");
     localStorage.setItem("dscj_cloud_account",JSON.stringify(d.account||{}))}catch(e){}
    if(d.server_time&&typeof licClockSyncServer==="function")licClockSyncServer(d.server_time*1000);
    cloudAudit("登录",cph+" 云端登录");
    if(typeof cloudLicCheck==="function")setTimeout(function(){cloudLicCheck(null,false)},300);
    log("云端账号登录",cph);render();
    toast("云端登录成功 · "+cloudRoleName(d.account&&d.account.role))})
   .catch(function(err){_clDone();
    _clSet(err&&err.message==="bad_credentials"?"手机号或密码不对"
     :err&&err.message==="timeout"?"云端连接超时（已自动重试一次），网络太慢，请稍后再试"
     :"云端连接失败，请检查网络","#c0392b")});
   break}
 case "cloud-logout":{
   cloudReq("/api/logout",{method:"POST"})
   .then(function(){
    try{localStorage.removeItem("dscj_cloud_token");
     localStorage.removeItem("dscj_cloud_account")}catch(e){}
    cloudAuditItems=null;render();toast("已退出云端账号")})
   .catch(function(){
    try{localStorage.removeItem("dscj_cloud_token");
     localStorage.removeItem("dscj_cloud_account")}catch(e){}
    cloudAuditItems=null;render();toast("云端连接失败，本机已退出云端账号")});
   break}
 case "cloud-audit-load":{
   if(!cloudToken()){cloudAuditMsg="先云端登录";render();toast("先云端登录");break}
   cloudAuditMsg="正在拉云端日志…";render();
   var ca=cloudAccount();
   cloudReq("/api/audit"+(ca&&ca.store_id
    ?"?store_id="+encodeURIComponent(ca.store_id):""))
   .then(function(d){cloudAuditItems=d.items||[];
    cloudAuditMsg="云端日志 "+cloudAuditItems.length+" 条";render()})
   .catch(function(err){cloudAuditItems=null;
    cloudAuditMsg=err&&err.message==="forbidden"?"无权查看云端日志"
     :"云端连接失败，拉不到云端日志";render();toast(cloudAuditMsg)});
   break}
 case "apply-retry":{var rr=applyRecords().filter(function(r){
    return r.id===id})[0];
   if(!rr||applySubmitting)break;applySubmitting=true;
   toast("正在重新提交到云端…");
   cloudReq("/api/applications",{method:"POST",auth:false,body:{
    type:rr.type,phone:rr.phone,name:rr.name,city:rr.city,
    store_count:rr.storeCount,business_type:rr.mode,contact:rr.contact}})
   .then(function(d){applySubmitting=false;rr.cloud=true;
    rr.status=d.status||"pending";if(d.id)rr.code=d.id;
    applyDoneId=rr.id;flushSave();render();viewTop();
    toast("已提交 · 待审核，申请编号 "+rr.code)})
   .catch(function(){applySubmitting=false;rr.cloud=false;rr.status="local";
    flushSave();render();
    toast("云端连接失败，仍未提交，检查网络后再点重新提交")});
   break}
 case "apply-again":applyDoneId="";render();viewTop();break;
 case "apply-del":{S.applications=applyRecords().filter(function(r){return r.id!==id});
   if(applyDoneId===id)applyDoneId="";flushSave();render();toast("申请记录已删掉");break}
 case "group-tab":{var _gv=el.getAttribute("data-v")||"overview";
   if(_gv.indexOf("rep:")===0){grpTab="report";repSubByCat.group=_gv.slice(4)}
   else grpTab=_gv;render();viewTop();break}
 case "group-login":{
   var gp=$("#grp-login-phone").value.trim(),gw=$("#grp-login-pass").value;
   var gg=S.groups.filter(function(x){return x.phone===gp})[0];
   if(!gg){toast("没找到这个集团账号，核对手机号");break}
   if(typeof secLoginLocked==="function"&&secLoginLocked(gp)){
    toast("账号已锁定，请 "+Math.ceil((secLoginLocked(gp).lockUntil-Date.now())/60000)+" 分钟后再试");break}
   if(gg.status!=="active"){toast("集团账号已停用，联系服务商恢复");break}
   if(!gg.pass){
    if(gw.length<6){toast("首次登录请自设密码，至少 6 位");break}
    gg.pass=passHash(gw);log("集团账号设密码",gg.name)}
   else if(!passVerify(gw,gg.pass)){if(typeof secLoginFail==="function")secLoginFail(gp);else toast("集团账号密码不对");break}
   else if(pwNeedsUpgrade(gg.pass))gg.pass=passHash(gw); /* 旧哈希登录自动升级 */
   if(typeof secLoginOk==="function")secLoginOk(gp);
   S.account={role:"group",groupId:gg.id};
   var own0=groupStores(gg);
   if(own0.length&&!own0.some(function(x){return x.id===S.currentStoreId}))
    S.currentStoreId=own0[0].id;
   log("集团账号登录",gg.name);
   opLog(gg.name,"集团账号","登录","—",0,"集团账号登录，旗下 "+own0.length+" 家门店");
   render();
   toast("已登录集团「"+gg.name+"」，旗下 "+own0.length+" 家门店");break}
 case "group-profile-save":{
   var g1=currentGroup();if(!g1){toast("先登录集团账号");break}
   var npw=$("#grp-pass-edit").value;
   if(npw&&npw.length<6){toast("新密码至少 6 位");break}
   g1.contact=$("#grp-contact-edit").value.trim();
   if(npw)g1.pass=passHash(npw)
   log("集团资料",g1.name);render();toast("集团资料已保存");break}
 case "group-store-add":{
   var g2=currentGroup();if(!g2){toast("先登录集团账号");break}
   var nsn=$("#grp-new-store").value.trim();if(!nsn){toast("填新门店名称");break}
   var _nsp0=$("#grp-new-phone").value.trim();
   if(groupStores(g2).some(function(x){return x.storeName===nsn})){toast("已有同名门店");break}
   if(_nsp0&&!/^1\d{10}$/.test(_nsp0)){toast("门店手机号填 11 位");break}
   if(_nsp0&&S.storeAccounts.some(function(x){return x.phone===_nsp0})){toast("这个手机号已有门店账号");break}
   var nsid=uid("st");
   var nsPhone=$("#grp-new-phone").value.trim(),nsMid=nextMerchantId();
   S.storeAccounts.push({id:nsid,storeName:nsn,type:"集团门店",groupId:g2.id,
    phone:nsPhone,merchantId:nsMid,account:nsPhone,passHash:"",
    status:"active",disabledModules:[],
    disableAt:"",expire:"",licRequired:true,cloudLicRequired:true,openedAt:today()});
   if(g2.syncStores)Object.keys(g2.syncStores).forEach(function(k){
    if(Array.isArray(g2.syncStores[k])&&g2.syncStores[k].indexOf(nsid)<0)
     g2.syncStores[k].push(nsid)});
   log("集团添加门店",g2.name+" · "+nsn);save();render();
   toast("已添加旗下门店："+nsn+"，商户ID "+nsMid+"，账号 "+(nsPhone||"待填")
    +"，首次登录自设密码，云端登录后绑定云授权");break}
 case "group-store-enter":{
   var g3=currentGroup();if(!g3){toast("先登录集团账号");break}
   var es=groupStores(g3).filter(function(x){return x.id===id})[0];
   if(!es){toast("这不是本集团旗下门店");break}
   S.currentStoreId=es.id;view="home";render();viewTop();
   toast("已切换到旗下门店："+es.storeName);break}
 case "group-store-toggle":{
   var g4=currentGroup();if(!g4){toast("先登录集团账号");break}
   var ts=groupStores(g4).filter(function(x){return x.id===id})[0];
   if(!ts){toast("这不是本集团旗下门店");break}
   if(ts.status==="active"){closeStoreAcct(ts);
    if(S.currentStoreId===ts.id){var _alt=groupStores(g4).filter(function(x){return x.id!==ts.id&&x.status==="active"})[0];
     if(_alt)S.currentStoreId=_alt.id}}
   else openStoreAcct(ts);
   render();toast(ts.storeName+(ts.status==="active"?" 已启用":" 已停用"));break}
 case "group-store-del":{
   var g5=currentGroup();if(!g5){toast("先登录集团账号");break}
   var ds2=groupStores(g5).filter(function(x){return x.id===id})[0];
   if(!ds2){toast("这不是本集团旗下门店");break}
   ds2.groupId="";ds2.type="单店";
   if(g5.syncStores)Object.keys(g5.syncStores).forEach(function(k){
    if(Array.isArray(g5.syncStores[k]))
     g5.syncStores[k]=g5.syncStores[k].filter(function(x){return x!==id})});
   ["promo","coupon","mpromo","recipe"].forEach(function(kind){
    grpItemList(kind).forEach(function(it){
     if(Array.isArray(it.storeIds))
      it.storeIds=it.storeIds.filter(function(x){return x!==id})})});
   log("门店移出集团",g5.name+" · "+ds2.storeName);render();
   toast(ds2.storeName+" 已移出集团");break}
 case "group-sync-save":{
   var g6=currentGroup();if(!g6){toast("先登录集团账号");break}
   if(!g6.sync)g6.sync={};if(!g6.syncStores)g6.syncStores={};
   GRP_SYNC_DEFS.forEach(function(o){
    var tg=document.querySelector('[data-grp-sync-toggle="'+o[0]+'"]');
    if(tg)g6.sync[o[0]]=tg.checked;
    var boxes=document.querySelectorAll('[data-grp-sync-store="'+o[0]+'"]');
    if(boxes.length)g6.syncStores[o[0]]=[].filter.call(boxes,function(b){return b.checked})
     .map(function(b){return b.value})});
   var gsum=GRP_SYNC_DEFS.map(function(o){
    return o[1].split("（")[0]+" "+(g6.sync[o[0]]?grpSyncSel(grpCtx(),o[0]).length+"家":"关")}).join("、");
   log("集团统一设置",g6.name+" "+gsum);
   save();render();toast("集团统一设置已保存（云同步未接通）："+gsum);break}
 case "cloud-backup-up":{
   if(!cloudToken()){toast("先云端登录再云备份");break}
   toast("正在云备份…");
   cloudReq("/api/backup",{relay:true,method:"POST",body:{name:"手动云备份",device_id:cloudDeviceId(),
    payload:JSON.stringify(backupPayload("cloud"))}})
   .then(function(d){toast("云备份完成（"+Math.round((d.size||0)/1024)+"KB，不含会员）")})
   .catch(function(e){toast("云备份失败："+String(e&&e.message||e))});
   break}
 case "cloud-backup-restore":{
   if(!cloudToken()){toast("先云端登录再云恢复");break}
   if(!confirm("用云端最新备份恢复？当前数据会被覆盖。\n注意：备份不含会员，会员恢复0人，本机会员原样保留；新电脑会员为空需另行导入。"))break;
   toast("正在拉取云备份…");
   cloudReq("/api/backup",{relay:true}).then(function(d){
    var list=d.backups||[];if(!list.length)throw new Error("云端还没有备份");
    return cloudReq("/api/backup/"+list[0].id,{relay:true})})
   .then(function(d){var parsed=JSON.parse(d.payload);
    if(backupChecksumState(parsed)==="missing"){
     if(!confirm("这份云备份是旧版导出的，没有完整性校验和，无法确认没被改过。仍要恢复？")){
      toast("已取消云恢复");return}
     parsed._noChecksumConfirmed=true}
    if(applyImportedBackup(parsed)){
     flushSaveDone().then(function(_ok){render();
      toast(_ok?"云恢复完成":"云恢复数据未保存成功，按顶部横幅处理后再营业")})}
    else toast(window._lastImportError==="checksum"
     ?"云备份校验失败：文件被改过或已损坏，已拒绝恢复，本机数据没动"
     :"云备份格式不对，未恢复")})
   .catch(function(e){toast("云恢复失败："+String(e&&e.message||e))});
   break}
case "group-channel-save":{ensureMarketingCfg();
S.groupChannels.forEach(function(g,i){
g.on=$("#gc-on-"+i).checked;g.rate=parseFloat($("#gc-rate-"+i).value)||0});
log("团购平台设置",S.groupChannels.filter(function(g){return g.on}).map(function(g){return g.name}).join("/"));
render();toast("团购平台设置已保存");break}
 case "cloud-lic-check":cloudLicCheck(null,true);break;
 case "cloud-lic-unbind":cloudLicUnbindSelf(null);break;
 }
}
