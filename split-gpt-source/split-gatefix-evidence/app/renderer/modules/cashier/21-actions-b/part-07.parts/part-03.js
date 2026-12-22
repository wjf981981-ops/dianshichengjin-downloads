 case "member-points-do":{ensureMemberCfg();ensureMarketingCfg();var mm3=memberById(id);if(!mm3)break;
   var mr=S.memberRules,pxType=($("#px-type")||{}).value||"balance";
   var qty=Math.max(1,parseInt(($("#px-qty")||{}).value,10)||1);
   var note=(($("#px-note")||{}).value||"").trim();
   var todayStr=localToday();
   var todayLed=allMemberLedger().filter(function(x){
    return x.memberId===mm3.id&&String(x.time||"").slice(0,10)===todayStr
     &&["积分兑换","积分兑券","积分兑菜","积分兑礼"].indexOf(x.type)>=0});
   if(mr.ptsExDailyTimes>0&&todayLed.length>=mr.ptsExDailyTimes){
    toast("今日兑换已达 "+mr.ptsExDailyTimes+" 次上限");break}
   var cost=0,label="",cashDue=0;
   var exPromo=memberPromoFor(mm3,"积分兑换日");
   var ex=exPromo&&exPromo.amt>0?exPromo.amt:mr.pointsExchange;
   var exAmt=exPromo&&exPromo.gift>0?exPromo.gift:mr.pointsExchangeAmt;
   var tpl=null,dish=null,gift=null;
   if(pxType==="balance"){
    if(!(ex>0)||!(exAmt>=0)){toast("积分兑换规则没设对，先在会员规则里设置");break}
    cost=ex*qty;label=qty+" 份余额 "+money(exAmt*qty)}
   else if(pxType==="coupon"){
    tpl=(S.coupons||[]).filter(function(c){return c.id===$("#px-coupon").value})[0];
    if(!tpl){toast("选优惠券");break}
    cost=(tpl.pointsCost>0?tpl.pointsCost:ex)*qty;label=qty+" 张「"+tpl.name+"」"}
   else if(pxType==="dish"){
    dish=(S.dishes||[]).filter(function(d){return d.id===$("#px-dish").value})[0];
    if(!dish){toast("选菜品");break}
    cost=Math.ceil((dish.price||0)*(mr.ptsDishPerYuan||10))*qty;
    label=qty+" 份「"+dish.name+"」兑换券"}
   else if(pxType==="gift"){
    gift=(S.pointsGifts||[]).filter(function(g){return g.id===$("#px-gift").value})[0];
    if(!gift){toast("选礼品");break}
    if((gift.stock||0)<qty){toast("礼品库存不足（剩 "+(gift.stock||0)+"）");break}
    var had=((mm3.pointsGiftCounts||{})[gift.id]||0);
    if(gift.perLimit>0&&had+qty>gift.perLimit){
     toast("每人限兑 "+gift.perLimit+"，已兑 "+had);break}
    cost=(gift.points||0)*qty;cashDue=Math.round((gift.cash||0)*qty*100)/100;
    label=qty+" 份礼品「"+gift.name+"」"+(cashDue?" + 现金 "+money(cashDue):"")}
   if(mr.ptsExMin>0&&cost<mr.ptsExMin){toast("未达兑换门槛 "+mr.ptsExMin+" 分");break}
   var todayPts=-todayLed.reduce(function(a,x){return a+(x.points||0)},0);
   if(mr.ptsExDailyPoints>0&&todayPts+cost>mr.ptsExDailyPoints){
    toast("今日兑换积分将超上限 "+mr.ptsExDailyPoints+" 分（已用 "+todayPts+"）");break}
   if((mm3.points||0)<cost){
    toast("积分不足，还差 "+(cost-(mm3.points||0))+" 分（当前 "+mm3.points+" 分）");break}
   if(cashDue>0&&!(($("#px-cash-confirm")||{}).checked)){
    toast("礼品加现金 "+money(cashDue)+"，先收款并勾选已收现金补差");break}
   if(pxType==="coupon"){
    if(couponIssueHeadroom(tpl,mm3)<qty){
     toast("券库存不足或超限领（可兑 "+couponIssueHeadroom(tpl,mm3)
      +" 张），未发券未扣积分");break}
    var _couponIdsBefore={},_ledgerIdsBefore={};
    (mm3.coupons||[]).forEach(function(c){_couponIdsBefore[c.id]=1});
    (S.memberLedger||[]).forEach(function(x){_ledgerIdsBefore[x.id]=1});
    var issued=0;for(var qi=0;qi<qty;qi++)issued+=couponIssueLimited(tpl,[mm3],"积分兑券");
    if(issued<qty){
     /* 事务回滚: 已发券/流水/库存全部撤回, 不免费得券 */
     mm3.coupons=(mm3.coupons||[]).filter(function(c){return _couponIdsBefore[c.id]});
     mm3.coupon=mm3.coupons.filter(function(c){return !c.used})[0]||mm3.coupons[0]||null;
     S.memberLedger=(S.memberLedger||[]).filter(function(x){return _ledgerIdsBefore[x.id]});
     tpl.stock=(tpl.stock||0)+issued;tpl.issued=Math.max(0,(tpl.issued||0)-issued);
     toast("券库存/限领不足，未发券未扣积分");break}}
   mm3.points-=cost;
   if(pxType==="balance"){
    mm3.balance=r2((mm3.balance||0)+exAmt*qty);
    memberLedger(mm3,"积分兑换",exAmt*qty,-cost,
     (exPromo?"「"+exPromo.name+"」":"")+cost+"积分兑换"+money(exAmt*qty)+"余额"
     +(note?" · "+note:""));
    if(exPromo)exPromo.used=(exPromo.used||0)+qty}
   else if(pxType==="coupon"){
    memberLedger(mm3,"积分兑券",0,-cost,label+(note?" · "+note:""))}
   else if(pxType==="dish"){
    for(var di=0;di<qty;di++)issueCouponTo(mm3,{name:dish.name+"兑换券",
     type:"兑换券",amount:dish.price||0,threshold:0,dishId:dish.id,
     dishName:dish.name,days:30},"积分兑菜");
    memberLedger(mm3,"积分兑菜",0,-cost,label+(note?" · "+note:""))}
   else if(pxType==="gift"){
    gift.stock-=qty;
    if(!mm3.pointsGiftCounts)mm3.pointsGiftCounts={};
    mm3.pointsGiftCounts[gift.id]=((mm3.pointsGiftCounts[gift.id]||0)+qty);
    memberLedger(mm3,"积分兑礼",0,-cost,label
     +(cashDue?" · "+($("#px-pay")||{}).value+"收款":"")+(note?" · "+note:""));
    log("积分兑礼",mm3.name+" "+label+(cashDue?" "+($("#px-pay")||{}).value:""))}
   save();closeModal();render();
   toast(mm3.name+" 已用 "+cost+" 积分兑换 "+label);break}
 case "member-points-adjust":{var mpa=memberById(id);
   showModal("<h2>积分增减 · "+esc(mpa.name)+"</h2><p>当前积分 "+mpa.points+"</p>"
    +'<label class="f"><span>增减积分</span><input id="pa-pts" type="number" value="100"></label>'
    +'<label class="f"><span>原因</span><input id="pa-note" placeholder=""></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="member-points-adjust-do" data-id="'+id+'">确认</button></div>');break}
 case "member-points-adjust-do":{var mpd2=memberById(id);
   var ppts=parseInt($("#pa-pts").value,10)||0;
   if(!ppts){toast("填积分");break}
   if(mpd2.points+ppts<0){toast("积分不足");break}
   mpd2.points+=ppts;
   memberLedger(mpd2,"积分调整",0,ppts,$("#pa-note").value.trim());
   closeModal();render();toast("积分已调整为 "+mpd2.points);break}
 case "member-coupons":memberCouponsModal(id);break;
 case "member-coupon-del":{var mdm=memberById(id);
   var mdc=mdm&&(mdm.coupons||[]).filter(function(c){return c.id===el.getAttribute("data-v")})[0];
   if(!mdc){toast("这张券不在了");break}
   showModal("<h2>删除优惠券</h2><p>确认删除「"+esc(mdc.name)+"」？删了不能恢复。</p>"
    +'<div class="foot"><button class="btn" data-act="member-coupons" data-id="'+id+'">取消</button>'
    +'<button class="btn danger big" data-act="member-coupon-del-do" data-id="'+id
    +'" data-v="'+mdc.id+'">确认删除</button></div>');break}
 case "member-coupon-del-do":{var ddm=memberById(id);
   if(ddm){var before=(ddm.coupons||[]).length;
    ddm.coupons=(ddm.coupons||[]).filter(function(c){return c.id!==el.getAttribute("data-v")});
    ddm.coupon=ddm.coupons.filter(function(c){return !c.used})[0]||ddm.coupons[0]||null;
    if(ddm.coupons.length<before){log("删除优惠券",ddm.name);save()}}
   render();memberCouponsModal(id);toast("已删除");break}
 case "member-coupon-issue":{var mim=memberById(id);
   var mit=S.coupons.filter(function(c){return c.id===(($("#mc-tpl")||{}).value||"")})[0];
   var miq=Math.max(1,Math.min(99,parseInt(($("#mc-qty")||{}).value,10)||1));
   if(!mim||!mit){toast("先选优惠券");break}
   var mid2=0;for(var mqi=0;mqi<miq;mqi++)mid2+=couponIssueLimited(mit,[mim],"单独发券");
   render();memberCouponsModal(id);
   toast(mid2?("已发 "+mid2+" 张："+mit.name):"没发出去：超每人限领或库存不足");break}
 case "member-coupon-pack":{var mpm=memberById(id);
   if(!S.mktExtra)S.mktExtra={};
   S.mktExtra.packName=(($("#mc-pack-name")||{}).value||"").trim()||"会员权益包";
   var mpids=[($("#mc-pack1")||{}).value,($("#mc-pack2")||{}).value,($("#mc-pack3")||{}).value].filter(Boolean);
   S.mktExtra.packC1=mpids[0]||"";S.mktExtra.packC2=mpids[1]||"";S.mktExtra.packC3=mpids[2]||"";
   var mpt=mpids.map(function(x){return S.coupons.filter(function(c){return c.id===x})[0]}).filter(Boolean);
   if(!mpm||!mpt.length){toast("选包内券");break}
   var mpn=0;mpt.forEach(function(t){mpn+=couponIssueLimited(t,[mpm],S.mktExtra.packName)});
   log("券包发放",S.mktExtra.packName+" "+mpm.name+" "+mpn+"张");
   render();memberCouponsModal(id);
   toast(mpn?(S.mktExtra.packName+" 已发 "+mpn+" 张"):"没发出去：超每人限领或库存不足");break}
 case "member-coupon-one":{var mco=memberById(id);
   var mcoTpls=S.coupons.filter(function(c){return c.on});
   showModal("<h2>发优惠券 · "+esc(mco.name)+"</h2>"
    +(mcoTpls.length?'<label class="f"><span>选择优惠券</span><select id="co1-tpl">'
      +mcoTpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
       +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join("")+"</select></label>"
      :'<p class="muted">暂无已启用的优惠券（已关闭的模板不能发，先去营销活动启用）</p>')
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(mcoTpls.length?'<button class="btn pri" data-act="member-coupon-one-do" data-id="'+id+'">发给这位会员</button>':"")
    +"</div>");break}
 case "member-coupon-one-do":{var mcod=memberById(id);
   var tpl=S.coupons.filter(function(c){return c.id===(($("#co1-tpl")||{}).value||"")})[0];
   if(!mcod||!tpl){toast("先选会员和优惠券");break}
   if(!tpl.on){toast("这张券模板已关闭，不能发，先启用再发");break}
   if(!couponIssueLimited(tpl,[mcod],"单独发券")){
    toast("没发出去：超每人限领或模板库存不足");break}
   closeModal();render();toast("已给 "+mcod.name+" 发券："+tpl.name);break}
 case "member-batch-coupon":{ensureMemberCfg();
   var bcTpls=S.coupons.filter(function(c){return c.on});
   showModal("<h2>批量发券</h2>"
    +(bcTpls.length?'<label class="f"><span>选择优惠券</span><select id="bc-tpl">'
      +bcTpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
       +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join("")+"</select></label>"
      +'<label class="f"><span>发给谁</span><select id="bc-target"><option>全部会员</option>'
      +memberLevelsSorted().map(function(l){return "<option>"+esc(l.name)+"</option>"}).join("")
      +"</select></label>"
      :'<p class="muted">暂无已启用的优惠券（已关闭的模板不能发，先去营销活动启用）</p>')
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(bcTpls.length?'<button class="btn pri big" data-act="member-batch-coupon-do">确认发券</button>':"")
    +"</div>");break}
 case "member-batch-coupon-do":{var btpl=S.coupons.filter(function(c){
    return c.id===$("#bc-tpl").value})[0];
   if(!btpl||!btpl.on){toast("这张券模板已关闭，不能发，先启用再发");break}
   var btargets=applicableMembers($("#bc-target").value);
   var bDone=couponIssueLimited(btpl,btargets,"批量发券");
   log("批量发券",btpl.name+" "+bDone+"人");
   closeModal();render();toast(bDone?"已给 "+bDone+" 位会员发券："+btpl.name
    +(bDone<btargets.length?"，其余超每人限领或库存不足":"")
    :"没发出去：都超每人限领或库存不足");break}
 case "member-price-save":{var pn3=0,pchg=[];
   window._mpChanged={};
   S.dishes.forEach(function(d){var inp=$("#mprice-"+d.id);
    if(inp){var nv=Math.max(0,parseFloat(inp.value)||0);
     if(nv!==d.member){pchg.push(d.name+" "+money(d.member)+"→"+money(nv));
      window._mpChanged[d.id]=1}
     d.member=nv;pn3++}});
   window._mpMsg=pchg.length
    ?"已保存：改了 "+pchg.length+" 道（"+pchg.slice(0,12).join("、")
     +(pchg.length>12?" 等":"")+"），红字行就是改过的。"
    :"已保存：这次没有改动，会员价和原来一样。";
   log("会员价设置","改 "+pchg.length+" 道");save();render();
   revealId("memberPrice");toast(window._mpMsg);break}
 case "member-price-batch":{var cat=$("#mp-cat").value;
   var rate=(parseFloat($("#mp-rate").value)||10)/10, bn=0,bchg=[];
   window._mpChanged={};
   S.dishes.forEach(function(d){if(cat==="全部"||d.cat===cat){
    var nv=Math.round(d.price*rate*10)/10;bn++;
    if(nv!==d.member){bchg.push(d.name+" "+money(d.member)+"→"+money(nv));
     window._mpChanged[d.id]=1}
    d.member=nv}});
   window._mpMsg=!bn
    ?"没生成："+cat+" 分类里没有菜。"
    :bchg.length
     ?"已生成并保存："+cat+" 共 "+bn+" 道，按 "+(rate*10)+" 折改了 "
      +bchg.length+" 道（"+bchg.slice(0,12).join("、")
      +(bchg.length>12?" 等":"")+"），红字行就是改过的。"
     :"已生成："+cat+" 共 "+bn+" 道按 "+(rate*10)
      +" 折算完和原来一样，没有变化。";
   log("会员价批量生成",window._mpMsg);save();render();
   revealId("memberPrice");toast(window._mpMsg);break}
 case "member-sms-one":{var mso=memberById(id);
   showModal("<h2>发短信 · "+esc(mso.name)+"</h2><p class='muted'>"+esc(maskPhone(mso.phone))
    +" · "+esc(mso.level)+" · 积分 "+mso.points+" · 余额 "+money(mso.balance)+"</p>"
    +'<label class="f"><span>短信内容（{姓名} {店名} {积分} {余额} 自动替换）</span>'
    +'<textarea id="sms-one-text" rows="3">{姓名} {店名} 会员活动，积分{积分}，余额{余额}</textarea></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="member-sms-one-do" data-id="'+id+'">发送短信</button></div>');break}
 case "member-sms-one-do":{var msod=memberById(id);
   var sn=sendMemberSms([msod],$("#sms-one-text").value.trim(),"会员短信");
   closeModal();render();
   toast(sn?"短信已进入发送队列（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");break}
 case "member-sms-send":{ensureMemberCfg();
   var target=$("#sms-target").value,targets2;
   if(target==="本月生日会员"){
    var mmth=localToday().slice(5,7);
    targets2=S.members.filter(function(m){
     return m.birthday&&String(m.birthday).slice(-5).slice(0,2)===mmth})}
   else targets2=applicableMembers(target);
   var _seenPh={};targets2.forEach(function(m){_seenPh[String(m.phone||"")]=1});
   _smsExtraPhones.forEach(function(ph){if(!_seenPh[ph])targets2.push(
    {id:"",name:"",phone:ph,level:"",points:0,balance:0})});
   if(!targets2.length){toast("发送对象里没有会员，也没有添加手机号");break}
   var sn2=sendMemberSms(targets2,$("#sms-text").value.trim(),$("#sms-tpl").value);
   if(sn2)_smsExtraPhones=[];
   render();toast(sn2?"短信已进入发送队列 "+sn2+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");break}
 case "member-import-template":{
   var irows=impTplRows();
   download("会员导入模板.csv","\ufeff"+irows.map(function(r){
    return r.map(impCsvCell).join(",")}).join("\n")+"\n","text/csv");
   toast("CSV 导入模板已下载，照格式填好再导入");break}
 case "member-report-export":{var rd4=memberReportData();
   var mrows=[["会员报表",rd4.label],["会员人数",rd4.ms.length],
    ["新增会员",rd4.newN],["升级人数",rd4.upgradeN],
    ["储值余额",Math.round(rd4.balTotal*100)/100],
    ["其中赠送余额",Math.round(rd4.giftBal*100)/100],
    ["充值笔数",rd4.rechargeN],["充值金额",Math.round(rd4.rechargeAmt*100)/100],
    ["赠送金额",Math.round(rd4.giftAmt*100)/100],
    ["储值消费",Math.round(rd4.balSpend*100)/100],
    ["会员消费金额",Math.round(rd4.spendAmt*100)/100],
    ["会员消费单数",rd4.bills.length],
    ["积分发放",rd4.ptsIn],["积分消耗",rd4.ptsOut],["积分余额",rd4.ptsTotal],
    ["开卡费笔数",rd4.cardFeeN],["开卡费金额",Math.round(rd4.cardFeeAmt*100)/100],
    [],["等级分布","人数","占比%","累计消费","人均消费","储值余额","开卡费"]];
   rd4.levels.forEach(function(l){mrows.push([l.name,l.n,
    Math.round(l.pct*10)/10,Math.round(l.spent*100)/100,
    Math.round(l.avg*100)/100,Math.round(l.bal*100)/100,Math.round((l.cardFee||0)*100)/100])});
   mrows.push(["合计",rd4.levels.reduce(function(a,l){return a+l.n},0),100,
    Math.round(rd4.levels.reduce(function(a,l){return a+l.spent},0)*100)/100,"",
    Math.round(rd4.levels.reduce(function(a,l){return a+l.bal},0)*100)/100]);
   impDownloadXlsx(mrows,"会员报表-"+today()+".xlsx","会员报表");
   toast("会员报表已导出Excel");break}
 case "member-report-print":{var rd3=memberReportData();
   var lines=["会员报表 "+rd3.label+(rd3.level!=="全部"?" · "+rd3.level:"")+" "+today(),
    "------------------------------",
    "会员人数 "+rd3.ms.length+" 人 · 新增 "+rd3.newN+" · 升级 "+rd3.upgradeN,
    "储值余额 "+money(rd3.balTotal)+"（赠送 "+money(rd3.giftBal)+"）",
    "充值 "+rd3.rechargeN+" 笔 "+money(rd3.rechargeAmt)+" · 赠送 "+money(rd3.giftAmt),
    "储值消费 "+money(rd3.balSpend),
    "会员消费 "+money(rd3.spendAmt)+" · "+rd3.bills.length+" 单 · 客单 "
     +(rd3.bills.length?money(rd3.spendAmt/rd3.bills.length):"—"),
    "积分发放 "+rd3.ptsIn+" · 消耗 "+rd3.ptsOut+" · 余额 "+rd3.ptsTotal+" 分",
    "开卡费 "+rd3.cardFeeN+" 笔 · "+money(rd3.cardFeeAmt),
    "------------------------------","等级分布"];
   rd3.levels.forEach(function(l){
    lines.push(l.name+" "+l.n+" 人 · 累计 "+money(l.spent)+" · 余额 "+money(l.bal)+" · 开卡费 "+money(l.cardFee||0))});
   lines.push("------------------------------",
    "本月生日 "+rd3.birthMonth.length+" 人 · 未来30天 "+rd3.in30.length+" 人",
    "30天未到店 "+rd3.churn30+" 人 · 60天 "+rd3.churn60+" 人 · 90天 "+rd3.churn90+" 人");
   enqueuePrint("会员报表",lines.join("\n"),"前台","");
   toast("会员报表已送打印");break}
 case "member-rule-save":{ensureMemberCfg();
   S.memberRules.crossStore=!!($("#mr-cross")||{}).checked;
   S.memberRules.blacklistBlock=!!($("#mr-black-block")||{}).checked;
   render();toast("跨店/黑名单设置已保存");break}
 case "member-import-template-xlsx":
   impDownloadXlsx(impTplRows(),"会员导入模板.xlsx");
   toast("Excel 导入模板已下载，照格式填好再导入");break;
 }
}
