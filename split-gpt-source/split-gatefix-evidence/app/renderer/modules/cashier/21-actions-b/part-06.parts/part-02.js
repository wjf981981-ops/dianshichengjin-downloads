function handleMpAct(act,el,id){
 switch(act){
 case "mp-focus":{mpEditId="";mpDraft=null;render();mpJumpForm();break}
 case "mp-edit":{ensureMemberCfg();mpEditId=id;mpDraft=null;render();mpJumpForm();break}
 case "mp-edit-cancel":{mpEditId="";mpDraft=null;render();revealId("memberPromos");break}
 case "mp-copy":{ensureMemberCfg();
  var mc=S.memberPromos.filter(function(p){return p.id===id})[0];if(!mc)break;
  var md=JSON.parse(JSON.stringify(mc));delete md.id;
  md.name=cloneCopyName(S.memberPromos,mc.name);md.on=false;
  md.used=0;md.offTotal=0;md.revenue=0;
  mpEditId="";mpDraft=md;render();mpJumpForm();
  toast("已复制整条设置：改名、时间、门店后点保存，保存前不会生效");break}
 case "mp-copy-text":{ensureMemberCfg();
  var mt=S.memberPromos.filter(function(p){return p.id===id})[0];if(!mt)break;
  copyTextAll(mpCopyText(mt),"活动内容已复制");break}
 case "mp-add":{ensureMemberCfg();var mpn=$("#mp-name").value.trim();
   if(!mpn){toast("填活动名");$("#mp-name").focus();break}
   var mpType=$("#mp-type").value,
       mpAmt=parseFloat($("#mp-amt").value)||0,
       mpGift=parseFloat($("#mp-gift").value)||0;
   if($("#mp-start").value&&$("#mp-end").value&&$("#mp-end").value<$("#mp-start").value){
    toast("结束日期不能早于开始日期");break}
   var mpDisc=parseFloat(($("#mp-disc")||{}).value)||0,
       mpCouponId=($("#mp-coupon")||{}).value||"",
       mpTiers=[1,2,3].map(function(n){return{
         amt:parseFloat((document.getElementById("mp-tier"+n+"-amt")||{}).value)||0,
         gift:parseFloat((document.getElementById("mp-tier"+n+"-gift")||{}).value)||0}})
        .filter(function(t){return t.amt>0&&t.gift>0});
   if(["会员专享满减","发券活动","充值赠送","储值套餐","积分兑换日","拉新有礼","会员日折扣","券包","权益卡","开卡礼","沉睡唤醒","圈人发券","消费有礼","节日有礼","首单有礼","结账推送券包","签到有礼","评价有礼","储值有礼"].indexOf(mpType)>=0
    &&mpGift<=0&&mpDisc<=0&&!mpCouponId&&!mpTiers.length
    &&!(parseFloat(($("#mp-giftpts")||{}).value)>0)
    &&!(parseFloat(($("#mp-giftbal")||{}).value)>0)
    &&!(parseFloat(($("#mp-openbal")||{}).value)>0)){
    toast("填赠送/抵扣金额或折扣率，不然活动没法生效");$("#mp-gift").focus();break}
   if(["积分兑换日"].indexOf(mpType)>=0&&mpAmt<=0){
    toast("填满额/充值额");$("#mp-amt").focus();break}
   var mpNum=function(i){return parseFloat((document.getElementById(i)||{}).value)||0};
   var mpVal=function(i){return (document.getElementById(i)||{}).value||""};
   var mpDish=dishById(mpVal("mp-dish")),mpGiftDish=dishById(mpVal("mp-giftdish"));
   var mpCoupon=(S.coupons||[]).filter(function(c){return c.id===mpCouponId})[0];
   var mpData={name:mpn,type:mpType,level:$("#mp-level").value,
    start:$("#mp-start").value,end:$("#mp-end").value,
    weekdays:($("#mp-wd")||{}).value?$("#mp-wd").value.trim():"",
    tag:($("#mp-tag")||{}).value?$("#mp-tag").value.trim():"",
    rfm:($("#mp-rfm")||{}).value||"",
    amt:mpAmt,gift:mpGift,desc:($("#mp-desc").value||"").trim(),
    discountRate:mpDisc,maxOff:mpNum("mp-maxoff"),
    dishId:mpVal("mp-dish"),dishName:mpDish?mpDish.name:"",
    cat:mpVal("mp-dishcat"),channels:mpVal("mp-channels"),
    timeFrom:mpVal("mp-tfrom"),timeTo:mpVal("mp-tto"),
    perLimit:mpNum("mp-perlimit"),dailyLimit:mpNum("mp-dailylimit"),
    quota:mpNum("mp-quota"),budget:mpNum("mp-budget"),
    stackable:mpVal("mp-stack")!=="0",
    pointsRate:mpNum("mp-ptsrate"),giftPoints:mpNum("mp-giftpts"),
    couponId:mpCouponId,couponName:mpCoupon?mpCoupon.name:"",
    couponQty:Math.max(1,mpNum("mp-couponqty")||1),tiers:mpTiers,
    birthdayBefore:mpNum("mp-bbefore"),birthdayAfter:mpNum("mp-bafter"),
    giftDishId:mpVal("mp-giftdish"),giftDishName:mpGiftDish?mpGiftDish.name:"",
    wakeDays:mpNum("mp-wakedays"),inviterGift:mpNum("mp-inviter"),
    inviteeGift:mpNum("mp-invitee"),openBalance:mpNum("mp-openbal"),
    cycleType:mpVal("mp-cycle"),
    cycleDay:mpVal("mp-cycleday")===""?null:parseInt(mpVal("mp-cycleday"),10),
    condType:mpVal("mp-cond")||"single",condCount:mpNum("mp-condcount"),
    giftBalance:mpNum("mp-giftbal"),giftGrowth:mpNum("mp-giftgrowth"),
    birthdayRange:mpVal("mp-brange")||"day",
    birthdayAwardAhead:mpNum("mp-baward"),signDays:mpNum("mp-signdays"),
    giftPriceMode:mpVal("mp-giftmode")||"low",
    nQty:mpNum("mp-nqty"),nPrice:mpNum("mp-nprice"),
    swapPrice:mpNum("mp-swapprice"),rechargeMultiple:mpNum("mp-rcmult"),
    storeScope:mpVal("mp-store")||"全部",balanceMin:mpNum("mp-balmin"),
    rewardScope:mpVal("mp-rewardscope"),cardType:mpVal("mp-cardtype")||"全部",
    segName:mpVal("mp-seg").trim(),packGapDays:mpNum("mp-packgap"),
    prizes:mpVal("mp-prizes").trim(),
    giftLevel:mpVal("mp-giftlevel"),giftLevelDays:mpNum("mp-giftleveldays"),
    cashbackPct:mpNum("mp-cashback"),commissionPct:mpNum("mp-commission")};
   mpData.on=!$("#mp-on")||$("#mp-on").checked;
   var mpOld=S.memberPromos.filter(function(p){return p.id===mpEditId})[0];
   if(mpOld&&mpOld.storeIds)mpData.storeIds=mpOld.storeIds.slice();
   else if(!mpOld&&mpDraft&&mpDraft.storeIds)mpData.storeIds=mpDraft.storeIds.slice();
   if(!mpOld&&S.memberPromos.some(function(p){return p.name===mpn})){
    toast("已有同名会员活动，换个名字再保存");$("#mp-name").focus();break}
   if(mpOld){Object.assign(mpOld,mpData);
    log("会员活动","编辑 "+mpn);mpEditId="";mpDraft=null;
    render();flushSave();revealId("memberPromos");
    toast("会员活动已保存"+(mpData.on?"并启用":"（已关闭）")+"："+mpn)}
   else{S.memberPromos.unshift(Object.assign({id:uid("mp"),used:0,offTotal:0,revenue:0},mpData));
    log("会员活动","新建 "+mpn);mpDraft=null;
    render();flushSave();revealId("memberPromos");
    toast("会员活动已新建"+(mpData.on?"并启用":"（已关闭）")+"："+mpn)}
   break}
 case "mp-toggle":{ensureMemberCfg();
   var mp=S.memberPromos.filter(function(p){return p.id===id})[0];
   mp.on=!mp.on;var mpInModal=!!document.getElementById("rcp-name");
   render();flushSave();
   if(mpInModal){var mpb3=document.createElement("button");
    mpb3.setAttribute("data-act","rc-promos-open");mpb3.style.display="none";
    document.body.appendChild(mpb3);mpb3.click();mpb3.remove()}
   else revealId("memberPromos");
   toast(mp.name+(mp.on?" 已启用":" 已停用"));break}
 case "mp-del":{ensureMemberCfg();
   var mpd=S.memberPromos.filter(function(p){return p.id===id})[0];
   S.memberPromos=S.memberPromos.filter(function(p){return p.id!==id});
   if(mpEditId===id)mpEditId="";
   render();flushSave();revealId("memberPromos");
   toast("已删除会员活动 "+(mpd?mpd.name:""));break}
 case "mp-issue":{ensureMemberCfg();ensureMarketingCfg();
   var mpi=S.memberPromos.filter(function(p){return p.id===id})[0];
   if(!mpi.on){toast("活动已关闭，先启用再发");break}
   if(mpi.type==="签到有礼"||mpi.type==="抽奖活动"){
    showModal("<h2>"+esc(mpi.name)+"</h2>"
     +'<label class="f"><span>会员</span><select id="mp-act-member">'
     +S.members.map(function(m){return '<option value="'+m.id+'">'
       +esc(m.name)+" "+esc(maskPhone(m.phone||""))+"</option>"}).join("")
     +"</select></label>"
     +(mpi.type==="抽奖活动"
       ?'<label class="f"><span>本次消费金额</span><input id="mp-draw-amt" type="number" min="0"></label>'
       :"")
     +'<div class="foot"><button class="btn" data-act="close">取消</button>'
     +'<button class="btn pri big" data-act="'
     +(mpi.type==="签到有礼"?"mp-signin-do":"mp-draw-do")
     +'" data-id="'+mpi.id+'">'
     +(mpi.type==="签到有礼"?"签到":"大转盘抽奖")+"</button></div>");
    break}
   var targets=S.members.filter(function(m){
    return memberPromoAudienceOk(mpi,m)&&!m.blacklist&&m.cardStatus!=="注销"
     &&(mpi.type!=="沉睡唤醒"
      ||memDaysSince(memBillStats(m).last||m.joinedAt)>=(mpi.wakeDays||S.memberRules.wakeDays||30))});
   if(!targets.length){toast("这个等级还没有会员");break}
   if(["发券活动","券包","开卡礼","沉睡唤醒","圈人发券","评价有礼"].indexOf(mpi.type)>=0){
    if(!mpi.gift&&!mpi.couponId&&!mpi.giftPoints&&!mpi.openBalance){
     toast("未填抵扣金额");break}
    var sentN=0;
    targets.forEach(function(m){
     if(!mpLimitOk(mpi,m))return;
     var qty=Math.max(1,mpi.couponQty||1),tpl=null;
     if(mpi.couponId)tpl=(S.coupons||[]).filter(function(c){
       return c.id===mpi.couponId})[0];
     if(tpl)for(var i=0;i<qty;i++){
       var c=issueCouponTo(m,tpl,"会员活动");
       if(mpi.packGapDays>0&&i>0)
        c.expireAt=couponDatePlus((tpl.days||30)+mpi.packGapDays*i);
       tpl.stock=Math.max(0,(tpl.stock||0)-1);tpl.issued=(tpl.issued||0)+1}
     else if(mpi.gift>0)for(var j=0;j<qty;j++){
       var c2=issueCouponTo(m,{name:mpi.name,amount:mpi.gift,
        threshold:mpi.amt||0},"会员活动");
       if(mpi.packGapDays>0&&j>0)
        c2.expireAt=couponDatePlus(30+mpi.packGapDays*j)}
     if(mpi.type==="开卡礼"){
      if(mpi.giftPoints>0){m.points=(m.points||0)+mpi.giftPoints;
       memberLedger(m,"开卡礼积分",0,mpi.giftPoints,mpi.name)}
      if(mpi.openBalance>0){m.balance+=mpi.openBalance;
       m.giftBalance=(m.giftBalance||0)+mpi.openBalance;
       memberLedger(m,"开卡礼余额",mpi.openBalance,0,mpi.name)}}
     mpRecordUse(mpi,m,mpi.openBalance||0,0);sentN++});
    render();flushSave();revealId("memberPromos");
    toast("已给 "+sentN+" 位"+mpi.level+"发券，结账选会员即可抵扣")}
   else{var sent=sendMemberSms(targets,
     "{姓名} {店名}「"+mpi.name+"」："+(mpi.desc||"报手机号"),mpi.name);
    render();toast(sent?"活动短信已进入发送队列 "+sent+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录")}
   break}
 case "mp-signin-do":{ensureMemberCfg();ensureMarketingCfg();
   var sp=S.memberPromos.filter(function(p){return p.id===id})[0];
   var sm=memberById(($("#mp-act-member")||{}).value);
   if(!sp||!sm)break;
   var sr=mpSignin(sp,sm);
   closeModal();render();flushSave();revealId("memberPromos");
   toast(sr.ok?sm.name+" 签到成功，连续 "+sr.streak+" 天"
     +(sr.granted?"，奖励已到账":""):sr.msg);break}
 case "mp-draw-do":{ensureMemberCfg();ensureMarketingCfg();
   var dp=S.memberPromos.filter(function(p){return p.id===id})[0];
   var dm=memberById(($("#mp-act-member")||{}).value);
   var damt=parseFloat(($("#mp-draw-amt")||{}).value)||0;
   if(!dp||!dm)break;
   if(dp.amt>0&&damt<dp.amt){toast("消费满 "+dp.amt+" 才能抽奖");break}
   if(!mpLimitOk(dp,dm)){toast("已达活动限次/名额/预算");break}
   var prizes=(dp.prizes||"").split(/[,，、]/).map(function(x){
     return x.trim()}).filter(Boolean).slice(0,8);
   if(!prizes.length){toast("先在活动设置里填抽奖奖项");break}
   var prize=prizes[Math.floor(Math.random()*prizes.length)];
   issueCouponTo(dm,{name:dp.name+"·"+prize,amount:dp.gift||0,threshold:0},
    "抽奖活动");
   mpRecordUse(dp,dm,0,damt);
   closeModal();render();flushSave();revealId("memberPromos");
   toast(dm.name+" 抽中："+prize);break}
 case "mp-group-add":{var gn=($("#mpg-new-name").value||"").trim();
   var gr=parseFloat($("#mpg-new-rate").value)||0;
   if(!gn){toast("填分组名字");break}
   if(!(gr>0&&gr<10)){toast("折扣填 0 到 10 之间，如 8");break}
   if(mpGroups().some(function(g){return g.name===gn})){toast("已有同名分组");break}
   var ng={id:uid("mpg"),name:gn,rate:gr,dishIds:S.dishes.map(function(d){return d.id})};window._mpEditGroup=ng.id;mpGroups().push(ng);window._mpPreviewGroup=ng.id;
   log("会员价分组","新建 "+gn+" "+gr+"折");save();render();revealId("memberPrice");
   toast("已新建分组："+gn+" "+gr+"折");break}
 case "mp-group-save":{var gg=mpGroups().filter(function(g){return g.id===id})[0];if(!gg)break;
   var gn2=($("#mpg-name-"+id).value||"").trim(),gr2=parseFloat($("#mpg-rate-"+id).value)||0;
   if(!gn2){toast("填分组名字");break}
   if(!(gr2>0&&gr2<10)){toast("折扣填 0 到 10 之间，如 8");break}
   gg.name=gn2;gg.rate=gr2;window._mpPreviewGroup=id;
   log("会员价分组","改 "+gn2+" "+gr2+"折");save();render();revealId("memberPrice");
   toast("分组已保存："+gn2+" "+gr2+"折");break}
 case "mp-group-del":{var gd=mpGroups().filter(function(g){return g.id===id})[0];if(!gd)break;
   var cnt=S.members.filter(function(m){return m.mpGroupId===id}).length;
   if(!confirm("删除分组「"+gd.name+"」？"+(cnt?cnt+" 个会员将改为不分组，结账用逐道会员价。":"")))break;
   S.memberRules.priceGroups=mpGroups().filter(function(g){return g.id!==id});
   S.members.forEach(function(m){if(m.mpGroupId===id)m.mpGroupId=""});
   if(window._mpPreviewGroup===id)window._mpPreviewGroup="";
   log("会员价分组","删除 "+gd.name);save();render();revealId("memberPrice");
   toast("分组已删除："+gd.name);break}
 case "mp-group-dishes":{window._mpEditGroup=id;window._mpPreviewGroup=id;render();revealId("memberPrice");break}
 case "mp-group-copy":{var gc=mpGroups().filter(function(g){return g.id===id})[0];if(!gc)break;
   var cn=gc.name+"副本",ci=2;while(mpGroups().some(function(g){return g.name===cn})){cn=gc.name+"副本"+ci;ci++}
   var nc={id:uid("mpg"),name:cn,rate:gc.rate,
    dishIds:Array.isArray(gc.dishIds)?gc.dishIds.slice():S.dishes.map(function(d){return d.id})};
   mpGroups().push(nc);window._mpEditGroup=nc.id;window._mpPreviewGroup=nc.id;
   log("会员价分组","复制 "+gc.name+" → "+cn);save();render();revealId("memberPrice");
   toast("已复制分组："+cn+"，改名字折扣勾选再保存");break}
 case "mp-group-preview":{window._mpPreviewGroup=id;render();revealId("memberPrice");break}
 }
}
/* 巨型事件分发拆分：账单模块动作（原 switch 内 bill- 分支原样搬出） */
