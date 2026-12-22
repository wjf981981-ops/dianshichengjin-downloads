/* split-deep2: modules/members/13-members.js 第2-698行 (part 1/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 13-members.js：会员/导入/储值调整（原 index.html 32980-35777 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 会员 ---------- */
var joinDone=null;
function vJoin(){
 var st=S.store;
 if(joinDone){var m=joinDone.m;
  return '<div class="member-card"><div class="mc-store">'+esc(st.name)+' · 会员</div>'
   +'<div class="mc-num">'+esc(m.cardNo||m.phone)+"</div>"
   +'<div style="color:rgba(245,241,230,.75)">'+esc(m.name)+" · "+esc(m.level)+"会员</div>"
   +'<div class="mc-row"><div><div class="mc-v">'+m.points+'</div><div class="mc-l">积分</div></div>'
   +'<div><div class="mc-v">'+money(m.balance)+'</div><div class="mc-l">余额</div></div>'
   +(m.coupon&&!m.coupon.used?'<div><div class="mc-v">'+m.coupon.amount+'</div><div class="mc-l">'
     +esc(m.coupon.name)+"（满"+m.coupon.threshold+"可用）</div></div>":"")
   +"</div></div>"
   +'<div class="card" style="margin-top:20px;text-align:center"><b style="font-size:17px">'
   +(joinDone.existing?"已是会员":"办会员成功")+"</b>"
   +(m.coupon&&!m.coupon.used?'<p class="muted">新会员券 '+m.coupon.amount+"</p>":"")
   +'<div class="row" style="justify-content:center"><button class="btn" data-act="join-again">换个手机号</button>'
   +'<button class="btn pri" data-act="go" data-v="home">返回首页</button></div></div>'}
 return '<div class="join-card">'
  +(safeQr(st.logo)?'<img loading="lazy" decoding="async" src="'+esc(safeQr(st.logo))+'" alt="店铺店标" style="width:56px;height:56px;object-fit:contain;border-radius:14px;margin-bottom:14px">':"")
  +'<div class="j-name">'+esc(st.name)+"</div>"
  +(function(){var sc=memSchemeOn();if(!sc)return "";
    return '<div class="join-perks">'
     +(sc.giftCoupon?'<div><div class="pv">'+sc.giftCoupon+'</div><div class="pl">新会员券（满'
       +(sc.giftThreshold||0)+"可用）</div></div>":"")
     +(sc.giftPoints?'<div><div class="pv">'+sc.giftPoints+'</div><div class="pl">入会赠积分</div></div>':"")
     +(sc.giftBalance?'<div><div class="pv">'+sc.giftBalance+'</div><div class="pl">入会赠余额</div></div>':"")
     +'<div><div class="pv">会员价</div><div class="pl">会员价</div></div>'
     +"</div>"})()
  +'<div style="margin-top:22px;border-top:1px solid rgba(201,168,106,.3);padding-top:16px">'
  +'<div style="color:#e3c98f;font-weight:700;margin-bottom:10px">会员等级</div>'
  +memberLevelsSorted().map(function(l){
    return '<div style="display:flex;gap:12px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.07)">'
     +'<b style="color:#fff;min-width:56px">'+esc(l.name)+"</b>"
     +'<span style="color:rgba(245,241,230,.72)">累计消费满 '+l.threshold+" · "
     +(l.discount/10)+"折 · "+l.pointsRate+"倍积分"
     +"</span></div>"}).join("")
  +"</div></div>"
  +'<div class="card"><h3>办会员</h3>'
  +'<label class="f"><span>姓名</span><input id="join-name" aria-label="姓名" placeholder="姓名"></label>'
  +'<label class="f"><span>手机号</span><input id="join-phone" aria-label="手机号" type="tel" inputmode="numeric" placeholder="手机号"></label>'
  +'<label class="f"><span>生日</span><input id="join-birthday" aria-label="生日" type="date"></label>'
  +'<label class="f"><span>性别</span><select id="join-gender" aria-label="性别"><option value="">选填</option><option>男</option><option>女</option></select></label>'
  +'<label class="f"><span>备注</span><input id="join-note" aria-label="备注" placeholder="备注（可不填）"></label>'
  +'<button class="btn pri big" style="width:100%" data-act="join-submit">立即办会员</button>'
  +'<p class="muted" style="text-align:center;margin:14px 0 0">'
  +(st.phone?"电话 "+esc(maskPhone(st.phone)):"")+(st.phone&&st.address?" · ":"")+(st.address?esc(st.address):"")
  +"</p></div>";
}
/* 会员等级设置：改名/门槛/折扣/积分倍数/权益，保存后结账自动按等级打折积点 */
function memberLevelsHtml(){
 var lv=memberLevelsSorted();
 var h='<div class="card" id="memberLevels" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员等级设置</h3>'
  +'<span class="badge b-free">共 '+lv.length+' 个等级</span><span class="grow"></span>'
  +'<label class="switch" style="padding:0"><input type="checkbox" id="lv-auto"'
  +(S.memberRules.autoUpgrade?" checked":"")+'> 自动升级</label>'
  +bulkBtn("level")
  +'<button class="btn" data-act="level-apply-all">按累计消费重算等级</button>'
  +'<button class="btn pri big" data-act="level-save">保存等级设置</button></div>'
  +''
  +'<div class="row" style="margin-bottom:16px"><label>结账优惠方式 <select id="lv-price-mode" aria-label="结账优惠方式">'
  +[["both","会员价 + 等级折扣都享"],["memberPrice","只享会员价"],["level","只享等级折扣"]].map(function(o){
    return '<option value="'+o[0]+'"'+(S.memberRules.priceMode===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label><label>积分兑换 <input id="lv-pts-ex" type="number" style="width:90px" value="'
  +S.memberRules.pointsExchange+'"> 分 = <input id="lv-pts-amt" type="number" style="width:80px" value="'
  +S.memberRules.pointsExchangeAmt+'"> 元余额</label>'
  +'</div>'
  +'<div class="row" style="margin-bottom:16px;flex-wrap:wrap">'
  +'<label>降级方式 <select id="lv-downgrade" aria-label="降级方式">'
  +[["keep","不降级（保级）"],["expire","等级到期降级"],["recalc","按累计消费降级"]]
   .map(function(o){return '<option value="'+o[0]+'"'
    +(S.memberRules.downgradeMode===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label>等级有效期 <input id="lv-valid-days" type="number" min="0" style="width:90px" value="'
  +(S.memberRules.levelValidDays||365)+'"> 天</label>'
  +'<label>保级宽限 <input id="lv-keep-days" type="number" min="0" style="width:90px" value="'
  +(S.memberRules.keepDays||30)+'"> 天</label>'
  +'<button class="btn" data-act="level-downgrade-check">升降级检查</button>'
  +'<span class="muted">会员价和等级折扣结账自动生效</span></div>'
  +'<div class="lv-grid">'+lv.map(function(l){
   var n=S.members.filter(function(m){return m.level===l.name}).length;
   return '<div class="lv-card"><div class="lv-top">'
    +'<input class="lv-name" id="lv-name-'+l.id+'" value="'+esc(l.name)+'" aria-label="等级名称">'
    +'<span class="lv-count">'+n+' 位会员</span></div>'
    +'<label class="f"><span>升级门槛（元）</span>'
    +'<input id="lv-th-'+l.id+'" type="number" min="0" value="'+l.threshold+'" aria-label="升级门槛"></label>'
    +'<div class="lv-2col"><label class="f"><span>结账折扣（折）</span>'
    +'<input id="lv-disc-'+l.id+'" type="number" step="0.1" min="1" max="10" value="'+(l.discount/10)+'" aria-label="结账折扣"></label>'
    +'<label class="f"><span>积分倍数</span>'
    +'<input id="lv-rate-'+l.id+'" type="number" step="0.1" min="0" value="'+l.pointsRate+'" aria-label="积分倍数"></label></div>'
    +'<label class="f"><span>卡费（元）</span>'
    +'<input id="lv-cardfee-'+l.id+'" type="number" min="0" step="0.01" value="'+(l.cardFee||0)+'" aria-label="卡费"></label>'
    +'<button class="lv-del" data-act="level-del" data-id="'+l.id+'">删除这个等级</button></div>'}).join("")
  +"</div>"
  +'<div class="row" style="margin-top:18px"><b>新增等级</b>'
  +'<input id="nl-name" placeholder="等级名" style="width:170px">'
  +'<input id="nl-th" type="number" placeholder="门槛累计消费" style="width:160px">'
  +'<input id="nl-disc" type="number" step="0.1" placeholder="折扣" style="width:130px">'
  +'<input id="nl-rate" type="number" step="0.1" placeholder="积分倍数" style="width:150px">'
  +'<input id="nl-cardfee" type="number" min="0" placeholder="卡费" style="width:110px">'
  +'<button class="btn pri" data-act="level-add">新增等级</button></div></div>';
 return h;
}
/* 会员活动：会员专享活动，和营销活动的全场活动分开 */
var MP_TYPES=["会员日双倍积分","会员日折扣","充值赠送","储值套餐","生日礼","发券活动","券包","权益卡","会员专享满减","积分兑换日","拉新有礼","开卡礼","沉睡唤醒","圈人发券","消费有礼","节日有礼","签到有礼","首单有礼","买2赠1","第二件半价","N件X元","低价换购","满折","储值免单","小额储值当餐折扣","结账推送券包","免配送费","抽奖活动","评价有礼","推荐有礼","储值有礼","储值助力返现","充值送会员","储值分销","自定义"];
var mpEditId="";
function mpJumpForm(){var f=document.getElementById("mpForm");
 if(f){if(typeof expandFoldAncestors==="function")expandFoldAncestors(f);
  f.scrollIntoView({behavior:"auto",block:"start"});
  f.style.transition="box-shadow .15s";
  f.style.boxShadow="0 0 0 3px var(--primary)";
  f.style.borderRadius="14px";
  setTimeout(function(){f.style.boxShadow=""},900)}
 var n=document.getElementById("mp-name");
 if(n)setTimeout(function(){n.focus()},60)}
function mpRuleText(p){
 var base;
 if(p.type==="会员日双倍积分")base="结账积分"+mpPointsRate(p)+"倍"
  +(p.giftPoints>0?"，再赠"+p.giftPoints+"积分":"")+"，自动计算";
 else if(p.type==="充值赠送"||p.type==="储值套餐"){
  var tiers=(p.tiers||[]).filter(function(t){return t.amt>0&&t.gift>0});
  base=tiers.length?tiers.map(function(t){return "充 "+t.amt+" 送 "+t.gift}).join("、")
    +"，按最高达档储值时自动到账"
   :"充 "+p.amt+" 送 "+p.gift+"，储值时自动到账"}
 else if(p.type==="生日礼")base="生日"
  +((p.birthdayBefore||p.birthdayAfter)
    ?"前"+(p.birthdayBefore||0)+"天至后"+(p.birthdayAfter||0)+"天":"当天")
  +(p.giftDishName?"赠"+p.giftDishName:"")
  +(p.gift>0?"，满 "+(p.amt||0)+" 减 "+p.gift+"，结账自动抵扣":"，结账提醒赠礼并记流水");
 else if(p.type==="发券活动"||p.type==="券包"||p.type==="圈人发券")
  base="点「发给适用会员」每人发 "+(p.couponQty||1)+" 张"
   +(p.couponName?"「"+p.couponName+"」":"满 "+(p.amt||0)+" 减 "+p.gift+" 券")
   +"，结账选券抵扣";
 else if(p.type==="积分兑换日")base=p.amt+" 积分兑换 "+p.gift+" 余额，会员列表点「积分兑换」";
 else if(p.type==="拉新有礼")base="新会员首单满 "+(p.amt||0)
  +" 减 "+(p.inviteeGift>0?p.inviteeGift:p.gift)
  +(p.inviterGift>0?"，邀请人得 "+p.inviterGift+" 券":"")+"，结账自动抵扣";
 else if(p.type==="开卡礼")base="新会员开卡"
  +((p.couponName||p.gift>0)?"发 "+(p.couponQty||1)+" 张"
    +(p.couponName?"「"+p.couponName+"」":"满 "+(p.amt||0)+" 减 "+p.gift+" 券"):"")
  +(p.giftPoints>0?"、赠"+p.giftPoints+"积分":"")
  +(p.openBalance>0?"、赠余额 "+p.openBalance:"")+"，开卡自动到账";
 else if(p.type==="沉睡唤醒")base="给 "+(p.wakeDays||30)
  +" 天没消费的会员发满 "+(p.amt||0)+" 减 "+p.gift+" 唤醒券";
 else if(p.discountRate>0&&p.discountRate<10)
  base=(p.amt>0?"满 "+p.amt+" ":"")+p.discountRate+"折"
   +(p.maxOff>0?"，最高抵 "+p.maxOff:"")+"，结账自动抵扣";
 else base=p.gift>0?"满 "+(p.amt||0)+" 减 "+p.gift+"，结账选会员自动抵扣":"按活动说明执行";
 var extra=[];
 if(p.dishName)extra.push("限"+p.dishName);
 if(p.cat)extra.push("限"+p.cat+"分类");
 if(p.channels)extra.push("限"+p.channels);
 if(p.timeFrom||p.timeTo)extra.push((p.timeFrom||"00:00")+"-"+(p.timeTo||"23:59"));
 if(p.weekdays)extra.push("周"+p.weekdays.split(",")
  .map(function(d){return "日一二三四五六"[+d]}).join("、"));
 if(p.perLimit>0)extra.push("每人限"+p.perLimit+"次");
 if(p.dailyLimit>0)extra.push("每日限"+p.dailyLimit+"次");
 if(p.quota>0)extra.push("总名额"+p.quota);
 if(p.budget>0)extra.push("预算 "+p.budget);
 if(p.stackable===false)extra.push("不可叠加");
 if(p.giftPoints>0&&p.type!=="会员日双倍积分"&&p.type!=="开卡礼")
  extra.push("赠"+p.giftPoints+"积分");
 return base+(extra.length?"（"+extra.join(" · ")+"）":"")}
