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
