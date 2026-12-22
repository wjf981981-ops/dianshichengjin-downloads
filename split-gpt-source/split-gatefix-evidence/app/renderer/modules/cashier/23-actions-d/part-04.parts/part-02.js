function handleCardLevelAct(act,el,id,ctx,t,e){
 switch(act){
 case "level-save":{ensureMemberCfg();var names={},bad="";
   S.memberLevels.forEach(function(l){
    var nm=($("#lv-name-"+l.id)||{}).value;nm=(nm||"").trim();
    if(!nm)bad="等级名不能为空";else if(names[nm])bad="等级名重复："+nm;
    names[nm]=1});
   if(bad){toast(bad);break}
   S.memberLevels.forEach(function(l){
    var nm=$("#lv-name-"+l.id).value.trim();
    if(nm!==l.name){S.members.forEach(function(m){if(m.level===l.name)m.level=nm});
     S.memberPromos.forEach(function(p){if(p.level===l.name)p.level=nm});l.name=nm}
    l.threshold=Math.max(0,parseFloat($("#lv-th-"+l.id).value)||0);
    l.discount=Math.min(100,Math.max(10,Math.round((parseFloat($("#lv-disc-"+l.id).value)||10)*10)));
    l.pointsRate=Math.max(0,parseFloat($("#lv-rate-"+l.id).value)||0);
    l.cardFee=Math.max(0,parseFloat(($("#lv-cardfee-"+l.id)||{}).value)||0);
    l.perk=""});
   S.memberRules.autoUpgrade=$("#lv-auto").checked;
   S.memberRules.priceMode=$("#lv-price-mode").value;
   S.memberRules.pointsExchange=Math.max(1,parseInt($("#lv-pts-ex").value,10)||100);
   S.memberRules.pointsExchangeAmt=Math.max(0,parseFloat($("#lv-pts-amt").value)||0);
   if($("#lv-downgrade"))S.memberRules.downgradeMode=$("#lv-downgrade").value;
   if($("#lv-valid-days"))S.memberRules.levelValidDays=
    Math.max(0,parseInt($("#lv-valid-days").value,10)||0);
   if($("#lv-keep-days"))S.memberRules.keepDays=
    Math.max(0,parseInt($("#lv-keep-days").value,10)||0);
   log("会员等级设置",S.memberLevels.map(function(l){return l.name}).join("/"));
   render();toast("会员等级已保存");break}
 case "level-add":{ensureMemberCfg();var ln=$("#nl-name").value.trim();
   if(!ln){toast("填等级名");var _nln=$("#nl-name");if(_nln)_nln.focus();break}
   if(S.memberLevels.some(function(l){return l.name===ln})){toast("已有这个等级");break}
   S.memberLevels.push({id:uid("lv"),name:ln,
    threshold:Math.max(0,parseFloat($("#nl-th").value)||0),
    discount:Math.min(100,Math.max(10,Math.round((parseFloat($("#nl-disc").value)||10)*10))),
    pointsRate:Math.max(0,parseFloat($("#nl-rate").value)||1),
    cardFee:Math.max(0,parseFloat(($("#nl-cardfee")||{}).value)||0),
    perk:""});
   render();revealId("memberLevels");
   ["nl-name","nl-th","nl-disc","nl-rate","nl-cardfee"].forEach(function(i){
    var e=document.getElementById(i);if(e)e.value=""});
   toast("已新增等级 "+ln);break}
 case "level-del":{ensureMemberCfg();
   if(S.memberLevels.length<=1){toast("至少保留一个等级");break}
   var dl=S.memberLevels.filter(function(l){return l.id===id})[0];
   var dn=S.members.filter(function(m){return m.level===dl.name}).length;
   if(dn){toast(dl.name+"还有 "+dn+" 位会员");break}
   S.memberLevels=S.memberLevels.filter(function(l){return l.id!==id});
   render();toast("已删除等级 "+dl.name);break}
 case "level-apply-all":
   showModal("<h2>按累计消费重算全部会员等级？</h2>"
    +"<p>每位会员按累计消费落到对应等级，可能升级也可能降级。手动送的等级会被覆盖。</p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="level-apply-all-do">确认重算</button></div>');break;
 case "level-apply-all-do":{ensureMemberCfg();var changed=0;
   S.members.forEach(function(m){var lv=memberLevelsSorted(),best=lv[0];
    lv.forEach(function(l){if((m.totalSpent||0)>=l.threshold)best=l});
    if(best.name!==m.level){memberLedger(m,"等级重算",0,0,m.level+" → "+best.name);
     m.level=best.name;changed++}});
   closeModal();render();toast("等级重算完成，"+changed+" 位会员等级有变化");break}
 case "ba-pick-member":{var bap=memberById(id);if(!bap)break;
   baMemberId=id;
   var baq2=$("#ba-q");if(baq2)baq2.value="";
   var bal2=$("#ba-pick-list");if(bal2)bal2.innerHTML="";
   var bac=document.querySelector(".modal .ba-cur");
   if(bac)bac.innerHTML='<span>'+esc(bap.name)+' · 当前储值余额</span><b>'
    +money(bap.balance)+"</b><span>"+esc(bap.level)+" · "+esc(maskPhone(bap.phone))
    +" · 卡号 "+esc(bap.cardNo||"")+"</span>";
   $$(".modal .foot button[data-id]").forEach(function(b){
    b.setAttribute("data-id",id)});
   var bat=$("#ba-target");if(bat)bat.value=bap.balance;
   var barl=$("#ba-refund-ledger");
   if(barl)barl.innerHTML=baRefundOptionsHtml(bap);
   baRefresh();break}
 case "ba-mode":{baMode=el.getAttribute("data-v");
   var seg=el.parentNode;if(seg)Array.prototype.forEach.call(seg.children,function(b){
    b.classList.toggle("on",b===el)});
   $("#ba-delta-f").style.display=baMode==="delta"?"":"none";
   $("#ba-target-f").style.display=baMode==="target"?"":"none";
   baRefresh();break}
 case "ba-quick":{baMode="delta";
   var seg2=document.querySelector(".ba-seg");
   if(seg2)Array.prototype.forEach.call(seg2.children,function(b,i){
    b.classList.toggle("on",i===0)});
   $("#ba-delta-f").style.display="";$("#ba-target-f").style.display="none";
   $("#ba-amt").value=el.getAttribute("data-v");baRefresh();break}
 case "ba-zero":{baMode="target";
   var seg3=document.querySelector(".ba-seg");
   if(seg3)Array.prototype.forEach.call(seg3.children,function(b,i){
    b.classList.toggle("on",i===1)});
   $("#ba-delta-f").style.display="none";$("#ba-target-f").style.display="";
   $("#ba-target").value=0;baRefresh();break}
 case "ba-reason":$("#ba-note").value=el.getAttribute("data-v");break;
 case "birthday-coupon":{var mbc=memberById(id);if(!mbc)break;
   var _by=new Date().getFullYear();
   if((mbc.coupons||[]).some(function(c){return !c.used&&c.name==="生日券满100减20"
     &&String(c.issuedAt||"").slice(0,4)===String(_by)})){
    render();revealId("memberBirthday");
    toast(mbc.name+" 今年生日券已发过，不重复发");break}
   issueCouponTo(mbc,{name:"生日券满100减20",amount:20,threshold:100},"生日礼");
   render();revealId("memberBirthday");
   toast("已给 "+mbc.name+" 发生日券满100减20");break}
 case "birthday-search":{var _bd=($("#bday-date")||{}).value;
   if(!_bd){toast("先选生日日期");break}
   window._bdayDate=_bd;render();revealId("memberBirthday");
   toast(_bd+" 生日会员 "+birthdayMembersOn(_bd).length+" 人");break}
 case "birthday-today":{window._bdayDate=localToday();render();revealId("memberBirthday");break}
 case "birthday-export":{var _qd=birthdayQueryDate(),_bl=birthdayMembersOn(_qd);
   if(!_bl.length){toast(_qd+" 没有生日会员，不导出空表");break}
   csvDownload("生日会员-"+_qd+".csv",[["姓名","等级","手机号","卡号","生日","余额","积分"]]
    .concat(_bl.map(function(m){return[m.name,m.level,m.phone,m.cardNo||"",
     String(m.birthday||"").slice(-5),m.balance,m.points]})));
   toast("生日会员已导出 "+_bl.length+" 人");break}
 case "birthday-print":{var _qd2=birthdayQueryDate(),_bl2=birthdayMembersOn(_qd2);
   if(!_bl2.length){toast(_qd2+" 没有生日会员，不打印空单");break}
   enqueuePrint("生日会员","生日会员 "+_qd2+" 共"+_bl2.length+"人\n"
    +_bl2.map(function(m){return m.name+" "+m.level+" "+m.phone
     +" 生日"+String(m.birthday||"").slice(-5)}).join("\n"),
    "前台","",{ticketType:"report"});
   toast("生日会员已送打印 "+_bl2.length+" 人");break}
 case "birthday-coupon-all":{ensureMemberCfg();
   var bsoon=birthdayMembersOn(birthdayQueryDate());
   if(!bsoon.length){toast(birthdayQueryDate()+" 没有生日会员");break}
   var _by2=String(new Date().getFullYear()),_bNew=0,_bSkip=0;
   bsoon.forEach(function(m){
    if((m.coupons||[]).some(function(c){return !c.used&&c.name==="生日券满100减20"
      &&String(c.issuedAt||"").slice(0,4)===_by2})){_bSkip++;return}
    issueCouponTo(m,{name:"生日券满100减20",amount:20,threshold:100},"生日礼");_bNew++});
   render();revealId("memberBirthday");
   toast("生日券新发 "+_bNew+" 人"+(_bSkip?"，已发过跳过 "+_bSkip+" 人":""));break}
 case "birthday-sms-all":{ensureMemberCfg();
   var bsoon2=birthdayMembersOn(birthdayQueryDate());
   if(!bsoon2.length){toast(birthdayQueryDate()+" 没有生日会员");break}
   var bs=sendMemberSms(bsoon2,
    "{姓名} {店名} 生日券已到账，报手机号使用","生日祝福");
   render();revealId("memberBirthday");
   toast(bs?"生日短信已进入发送队列 "+bs+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");break}
 case "invite-create":{
  ensureReserveCfg();
  var ivCust=$("#iv-cust").value.trim();if(!ivCust){toast("填受邀客人");break}
  lastInvite={cust:ivCust,event:$("#iv-event").value,date:$("#iv-date").value||resDate,
   time:$("#iv-time").value||"18:30",table:$("#iv-table").value,
   by:$("#iv-by").value.trim()||"店长"};
  S.inviteLogs.unshift({id:uid("iv"),cust:ivCust,event:lastInvite.event,
   date:lastInvite.date,time:lastInvite.time,table:lastInvite.table,
   template:lastInvite.event,status:"已生成",by:lastInvite.by});
  render();toast(ivCust+" "+lastInvite.event+"邀请函已生成");break}
 case "invite-copy":{
  var ivTx=$("#iv-text");if(!ivTx)break;
  ivTx.select();
  if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(ivTx.value).then(function(){toast("邀请函文字已复制，可粘贴发微信")},
    function(){toast("已选中邀请函文字，长按复制")});
  else toast("已选中邀请函文字，长按复制");
  break}
 case "invite-download":{
  if(!lastInvite)break;var ivt2=inviteTextOf(lastInvite);
  download(lastInvite.cust+"-"+lastInvite.event+"邀请函.txt",
   ivt2.title+"\n\n"+ivt2.body,"text/plain;charset=utf-8");
  toast("邀请函已下载");break}
 case "invite-sms":{
  if(!lastInvite)break;
  var ivc=custByPhoneOrName("",lastInvite.cust);
  smsEnqueue({time:today()+" "+nowT(),
   phone:ivc?ivc.phone:"未留电话",name:lastInvite.cust,
   text:lastInvite.cust+"您好，诚邀您参加 "+lastInvite.date+" "+lastInvite.time
    +" "+lastInvite.event+"（"+lastInvite.table+"），邀请函已生成，恭候光临。",
   kind:"邀请函",status:"已加入发送队列"});
  var lastLog=S.inviteLogs[0];if(lastLog)lastLog.status="已发送";
  render();toast("邀请函短信已加入队列");break}
 case "points-rule-toggle":
   window._ptsRuleOpen=!window._ptsRuleOpen;render();
   revealId("memberPacks");break;
 case "points-rule-save":{ensureMemberCfg();
   S.memberRules.pointsValidDays=parseInt(($("#mr-points-days")||{}).value,10)||0;
   S.memberRules.pointsWarnDays=parseInt(($("#mr-points-warn")||{}).value,10)||0;
   S.memberRules.ptsExMin=Math.max(0,parseInt(($("#mr-pts-min")||{}).value,10)||0);
   S.memberRules.ptsExDailyTimes=Math.max(0,parseInt(($("#mr-pts-dtimes")||{}).value,10)||0);
   S.memberRules.ptsExDailyPoints=Math.max(0,parseInt(($("#mr-pts-dpoints")||{}).value,10)||0);
   S.memberRules.ptsDishPerYuan=Math.max(1,parseInt(($("#mr-pts-dishrate")||{}).value,10)||10);
   S.memberRules.ptsExBalance=!!($("#mr-pts-balance")||{}).checked;
   S.memberRules.ptsExCoupon=!!($("#mr-pts-coupon")||{}).checked;
   S.memberRules.ptsExDish=!!($("#mr-pts-dish")||{}).checked;
   S.memberRules.ptsExGift=!!($("#mr-pts-gift")||{}).checked;
   (S.pointsGifts||[]).forEach(function(g){
    var gv=function(k){return ($("#pg-"+k+"-"+g.id)||{}).value};
    g.on=!!($("#pg-on-"+g.id)||{}).checked;
    g.name=(gv("name")||g.name).trim()||g.name;
    g.points=Math.max(1,parseInt(gv("points"),10)||g.points||1);
    g.cash=Math.max(0,parseFloat(gv("cash"))||0);
    g.stock=Math.max(0,parseInt(gv("stock"),10)||0);
    g.perLimit=Math.max(0,parseInt(gv("limit"),10)||0)});
   render();flushSave();toast("积分规则已保存");break}
 case "points-gift-add":{ensureMemberCfg();
   S.pointsGifts.push({id:uid("pg"),name:"新礼品",points:200,cash:0,stock:10,perLimit:1,on:true});
   render();revealId("memberPacks");toast("礼品已新建，填好点保存积分规则");break}
 case "points-gift-del":{ensureMemberCfg();
   S.pointsGifts=S.pointsGifts.filter(function(g){return g.id!==id});
   render();revealId("memberPacks");toast("礼品已删除");break}
 case "points-expire-clean":{ensureMemberCfg();
   memPointsExpireCheck(true);revealId("memberPacks");break}
 case "card-use":{ensureMemberCfg();
   var cuM=memberById(id),cuC=cuM&&(cuM.cards||[]).filter(function(c){
    return c.id===el.getAttribute("data-card")})[0];
   if(cuM&&cuC){
     /* 人工核销与正常结账同一套完整检查: 冻结/注销/已退款/过期/次数/门店/限用 */
     if(!memCardUsable(cuC)){
      toast(cuC.status==="冻结"?"这张卡已冻结，不能核销"
       :cuC.status==="注销"?"这张卡已注销，不能核销"
       :cuC.status==="已退款"?"这张卡已退款，不能核销"
       :(cuC.expireAt&&localToday()>cuC.expireAt)?"这张卡已过期，不能核销"
       :"这张卡次数已用完");render();break}
     if(cuC.storeScope&&cuC.storeScope!=="全部"
        &&cuC.storeScope!==S.currentStoreId){
      toast("这张卡仅限指定门店使用，本店不能核销");render();break}
     if(cuC.dailyLimit>0&&cuC.dailyUsed
      &&cuC.dailyUsed.date===localToday()&&cuC.dailyUsed.n>=cuC.dailyLimit){
      toast("今日已达限用次数");render();break}
     if(cardRecordUse(cuC)){
      memberLedger(cuM,"权益卡核销",0,0,(cuC.kind||"")+" "+cuC.name+" 核销 剩余"+cuC.usesLeft);
      toast(cuM.name+" 已核销一次，剩余 "+cuC.usesLeft+" 次")}
     else toast("这张卡次数已用完")}
   render();break}
 case "card-toggle":{ensureMemberCfg();
   var ctM=memberById(id),ctC=ctM&&(ctM.cards||[]).filter(function(c){
    return c.id===el.getAttribute("data-card")})[0];
   if(ctC)ctC.status=ctC.status==="冻结"?"正常":"冻结";
   render();toast("卡状态已更新");break}
 case "card-del":{ensureMemberCfg();
   var cdM=memberById(id);
   if(cdM)cdM.cards=(cdM.cards||[]).filter(function(c){
    return c.id!==el.getAttribute("data-card")});
   render();toast("卡已退卡删除");break}
 case "card-transfer":{ensureMemberCfg();
   var tfM=memberById(id),tfC=tfM&&(tfM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(!tfC)break;
   if(!tfC.transferable){toast("这张卡不可转赠");break}
   showModal("<h2>转赠 "+esc(tfC.name)+"</h2>"
    +'<label class="f"><span>转给会员</span><select id="card-tf-member">'
    +S.members.filter(function(m){return m.id!==tfM.id}).map(function(m){
      return '<option value="'+m.id+'">'+esc(m.name)+" "+esc(maskPhone(m.phone||""))
       +"</option>"}).join("")+"</select></label>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="card-transfer-do" data-id="'+tfM.id
    +'" data-card="'+tfC.id+'">确认转赠</button></div>');break}
 case "card-transfer-do":{ensureMemberCfg();
   var tdM=memberById(id),tdTo=memberById(($("#card-tf-member")||{}).value);
   var tdC=tdM&&(tdM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(tdM&&tdTo&&tdC&&tdC.transferable){
    tdM.cards=tdM.cards.filter(function(c){return c.id!==tdC.id});
    tdTo.cards=tdTo.cards||[];tdTo.cards.push(tdC);
    memberLedger(tdM,"权益卡转赠",0,0,tdC.name+" 转给 "+tdTo.name);
    memberLedger(tdTo,"权益卡转入",0,0,tdC.name+" 来自 "+tdM.name);
    closeModal();render();flushSave();
    toast("已转赠给 "+tdTo.name)}break}
 case "card-refund":{ensureMemberCfg();
   var rfM=memberById(id),rfC=rfM&&(rfM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(!rfM||!rfC)break;
   if(rfC.status==="已退款"){toast("这张卡已退款，不能重复退款");break}
   if(rfC.status==="注销"){toast("这张卡已注销，不能退款");break}
   if(rfC.refundRule==="none"){toast("这张卡不可退款");break}
   var rfAmt=0;
   if(rfC.refundRule==="full"){
    if((rfC.usesLeft||0)<(rfC.totalUses||rfC.usesLeft||0)){
     toast("已使用过，不能全额退");break}
    rfAmt=rfC.price||0}
   else rfAmt=(rfC.totalUses>0)
    ?Math.round((rfC.price||0)*(rfC.usesLeft||0)/rfC.totalUses*100)/100
    :(rfC.price||0);
   if(!(rfAmt>0)){toast("这张卡剩余可退金额为0，不能退款");break}
   rfC.status="已退款";rfC.usesLeft=0;
   rfM.balance=Math.round((rfM.balance+rfAmt)*100)/100;
   memberLedger(rfM,"权益卡退款",rfAmt,0,rfC.name+" 退到余额");
   render();flushSave();toast("已退款 "+rfAmt+" 到余额");break}
 case "card-renew":{ensureMemberCfg();
   var rnM=memberById(id),rnC=rnM&&(rnM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(!rnM||!rnC)break;
   var rnPrice=rnC.renewPrice>0?rnC.renewPrice:(rnC.price||0);
   rnC.expireAt=addDaysStr(rnC.expireAt&&rnC.expireAt>today()
     ?rnC.expireAt:today(),rnC.validDays||180);
   rnC.usesLeft=(rnC.usesLeft||0)+(rnC.totalUses||0);
   if(rnC.status==="已退款")rnC.status="正常";
   memberLedger(rnM,"权益卡续卡",0,0,rnC.name+" 续卡价 "+rnPrice
    +" 有效期至 "+rnC.expireAt);
   render();flushSave();
   toast("续卡成功，有效期至 "+rnC.expireAt);break}
 case "level-downgrade-check":{ensureMemberCfg();
   var lvChanged=0;
   S.members.forEach(function(m){
    var before=m.level;applyAutoLevel(m);
    if(m.level!==before)lvChanged++});
   render();revealId("memberLevels");
   var _lvWhy="（降级方式："+({keep:"保级",expire:"到期降级"}[S.memberRules.downgradeMode]||"按累计消费")
    +"，自动升级"+(S.memberRules.autoUpgrade===false?"关":"开")+"）";
   toast(lvChanged?("升降级检查完成，"+lvChanged+" 位会员等级变动")
    :"升降级检查完成，等级无变动"+_lvWhy);break}
 }
}
