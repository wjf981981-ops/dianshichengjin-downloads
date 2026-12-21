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
function memberPromosHtml(){
 ensureMemberCfg();
 var onN=S.memberPromos.filter(memberPromoActive).length;
 var lvNames=["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name}));
 var h='<div class="card" id="memberPromos" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员活动</h3>'
  +'<span class="badge b-free">进行中 '+onN+' 个</span>'
  +'<span class="muted">共 '+S.memberPromos.length+' 个</span><span class="grow"></span>'
  +bulkBtn("mpromo")+'<button class="btn pri big" data-act="mp-focus">＋ 新建会员活动</button></div>'
  +'<p class="muted"></p>'
  +(S.memberPromos.length?S.memberPromos.map(function(p){
    var active=memberPromoActive(p);
     var state=active?"已启用 · 进行中":(p.on?"已启用 · 未到时间":"已关闭");
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(p.name)+'</b>'
     +'<div class="mp-meta"><span class="badge">'+esc(p.type)+'</span>'
     +'<span class="badge">适用：'+esc(p.level||"全部会员")+"</span>"
     +((p.start||p.end)?'<span class="badge">'+esc(p.start||"即日起")+" 至 "+esc(p.end||"长期")+"</span>":"")
     +(p.amt?'<span class="badge">满/充 '+p.amt+"</span>":"")
     +(p.gift?'<span class="badge">赠/抵 '+p.gift+"</span>":"")
     +(p.discountRate>0&&p.discountRate<10?'<span class="badge">'+p.discountRate+"折</span>":"")
     +(p.maxOff?'<span class="badge">最高抵 '+p.maxOff+"</span>":"")
     +(p.dishName?'<span class="badge">限'+esc(p.dishName)+"</span>":"")
     +(p.cat?'<span class="badge">限'+esc(p.cat)+"</span>":"")
     +(p.channels?'<span class="badge">'+esc(p.channels)+"</span>":"")
     +((p.timeFrom||p.timeTo)?'<span class="badge">'+esc(p.timeFrom||"00:00")+"-"+esc(p.timeTo||"23:59")+"</span>":"")
     +(p.perLimit?'<span class="badge">每人限'+p.perLimit+"次</span>":"")
     +(p.dailyLimit?'<span class="badge">每日限'+p.dailyLimit+"次</span>":"")
     +(p.quota?'<span class="badge">名额 '+(p.used||0)+"/"+p.quota+"</span>":"")
     +(p.budget?'<span class="badge">预算 '+(p.offTotal||0)+"/"+p.budget+"</span>":"")
     +(p.stackable===false?'<span class="badge">不可叠加</span>':"")
     +(p.pointsRate>0?'<span class="badge">积分'+p.pointsRate+"倍</span>":"")
     +(p.giftPoints?'<span class="badge">赠'+p.giftPoints+"积分</span>":"")
     +"</div>"
     +'<div class="mp-meta" style="margin-top:5px">'
     +'<span class="badge">参与 '+(p.used||0)+" 次</span>"
     +'<span class="badge">抵扣/赠送合计 '+(p.offTotal||0)+"</span>"
     +'<span class="badge">带动营收 '+(p.revenue||0)+"</span></div>"
     +'<div class="muted" style="margin-top:5px">'+esc(mpRuleText(p))
     +(p.desc?" · "+esc(p.desc):"")+"</div></div>"
     +'<span class="badge '+(active?"b-free":p.on?"b-res":"b-gray")+'" style="font-size:13px;padding:5px 14px">'+state+"</span>"
     +'<button class="btn" data-act="mp-issue" data-id="'+p.id+'">'
     +(p.type==="签到有礼"?"会员签到":p.type==="抽奖活动"?"大转盘抽奖"
       :["发券活动","券包","开卡礼","沉睡唤醒","圈人发券","评价有礼"]
        .indexOf(p.type)>=0?"发给适用会员":"通知适用会员")+"</button>"
     +mktSwitchHtml(p.on,"mp-toggle",p.id)
     +'<button class="btn" data-act="mp-copy" data-id="'+p.id+'">复制活动</button>'
     +'<button class="btn" data-act="mp-copy-text" data-id="'+p.id+'">复制内容</button>'
     +'<button class="btn" data-act="mp-edit" data-id="'+p.id+'">编辑</button>'
     +'<button class="mini red" data-act="mp-del" data-id="'+p.id+'">删除</button></div>'}).join("")
   :'<p class="muted">暂无会员活动</p>')
  +(function(){var ep=S.memberPromos.filter(function(x){return x.id===mpEditId})[0]||mpDraft||{};
   return '<div class="mp-form" id="mpForm">'
  +'<label class="f wide"><span>活动名</span><input id="mp-name" aria-label="活动名" placeholder="" value="'+esc(ep.name||"")+'"></label>'
  +'<label class="f"><span>活动类型</span><select id="mp-type" aria-label="活动类型">'
  +MP_TYPES.map(function(t){return "<option"+(ep.type===t?" selected":"")+">"+t+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>适用等级</span><select id="mp-level" aria-label="适用等级">'
  +lvNames.map(function(t){return "<option"+(ep.level===t?" selected":"")+">"+esc(t)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>开始日期</span><input id="mp-start" aria-label="开始日期" type="date" value="'+esc(ep.start||"")+'"></label>'
  +'<label class="f"><span>结束日期</span><input id="mp-end" aria-label="结束日期" type="date" value="'+esc(ep.end||"")+'"></label>'
  +'<label class="f"><span>满额/充值额（元）</span><input id="mp-amt" aria-label="满额充值额" type="number" min="0" placeholder="" value="'+(ep.amt||"")+'"></label>'
  +'<label class="f"><span>赠送/抵扣（元）</span><input id="mp-gift" aria-label="赠送抵扣" type="number" min="0" placeholder="" value="'+(ep.gift||"")+'"></label>'
  +pickChecks("mp-wd","适用星期（不选=每天）",weekdayOpts(),ep.weekdays,true)
  +pickSelect("mp-tag","指定标签（圈人）",tagPickOpts(),ep.tag||"")
  +'<label class="f"><span>RFM人群（圈人）</span><select id="mp-rfm">'
  +[""].concat(MEM_SEGMENTS).map(function(t){
    return "<option"+(ep.rfm===t?" selected":"")+">"+t+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>折扣率（折，如8.5）</span><input id="mp-disc" type="number" step="0.1" min="0" max="10" value="'+(ep.discountRate||"")+'"></label>'
  +'<label class="f"><span>最高抵扣（元）</span><input id="mp-maxoff" type="number" min="0" value="'+(ep.maxOff||"")+'"></label>'
  +'<label class="f"><span>适用菜品</span><select id="mp-dish"><option value="">全部菜品</option>'
  +(S.dishes||[]).map(function(d){return '<option value="'+d.id+'"'
    +(ep.dishId===d.id?" selected":"")+">"+esc(d.name)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>适用分类</span><select id="mp-dishcat"><option value="">全部分类</option>'
  +Array.from(new Set((S.dishes||[]).map(function(d){return d.cat}).filter(Boolean)))
    .map(function(c){return "<option"+(ep.cat===c?" selected":"")+">"+esc(c)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>适用渠道</span><select id="mp-channels">'
  +[["","全部渠道"],["堂食","堂食"],["外卖","外卖"],["自提","自提"],["堂食,自提","堂食+自提"],["堂食,外卖","堂食+外卖"]]
    .map(function(o){return '<option value="'+o[0]+'"'
     +((ep.channels||"")===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>可用时段起</span><input id="mp-tfrom" type="time" value="'+esc(ep.timeFrom||"")+'"></label>'
  +'<label class="f"><span>可用时段止</span><input id="mp-tto" type="time" value="'+esc(ep.timeTo||"")+'"></label>'
  +'<label class="f"><span>每人限次（0不限）</span><input id="mp-perlimit" type="number" min="0" value="'+(ep.perLimit||"")+'"></label>'
  +'<label class="f"><span>每日限次（0不限）</span><input id="mp-dailylimit" type="number" min="0" value="'+(ep.dailyLimit||"")+'"></label>'
  +'<label class="f"><span>活动总名额（0不限）</span><input id="mp-quota" type="number" min="0" value="'+(ep.quota||"")+'"></label>'
  +'<label class="f"><span>预算上限（元，0不限）</span><input id="mp-budget" type="number" min="0" value="'+(ep.budget||"")+'"></label>'
  +'<label class="f"><span>与其他优惠叠加</span><select id="mp-stack">'
  +'<option value="1"'+(ep.stackable===false?"":" selected")+'>可叠加</option>'
  +'<option value="0"'+(ep.stackable===false?" selected":"")+'>不可叠加</option></select></label>'
  +'<label class="f"><span>积分倍数（双倍积分）</span><input id="mp-ptsrate" type="number" step="0.5" min="0" value="'+(ep.pointsRate||"")+'"></label>'
  +'<label class="f"><span>赠送积分</span><input id="mp-giftpts" type="number" min="0" value="'+(ep.giftPoints||"")+'"></label>'
  +'<label class="f"><span>发券选优惠券</span><select id="mp-coupon"><option value="">按满额/抵扣发券</option>'
  +(S.coupons||[]).map(function(c){return '<option value="'+c.id+'"'
    +(ep.couponId===c.id?" selected":"")+">"+esc(c.name)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>每人发几张</span><input id="mp-couponqty" type="number" min="1" value="'+(ep.couponQty||1)+'"></label>'
  +[1,2,3].map(function(n){var t=(ep.tiers||[])[n-1]||{};
    return '<label class="f"><span>充值阶梯'+n+' 充（元）</span><input id="mp-tier'+n+'-amt" type="number" min="0" value="'+(t.amt||"")+'"></label>'
     +'<label class="f"><span>阶梯'+n+' 送（元）</span><input id="mp-tier'+n+'-gift" type="number" min="0" value="'+(t.gift||"")+'"></label>'}).join("")
  +'<label class="f"><span>生日提前天数</span><input id="mp-bbefore" type="number" min="0" value="'+(ep.birthdayBefore||"")+'"></label>'
  +'<label class="f"><span>生日延后天数</span><input id="mp-bafter" type="number" min="0" value="'+(ep.birthdayAfter||"")+'"></label>'
  +'<label class="f"><span>生日赠菜品</span><select id="mp-giftdish"><option value="">不赠菜</option>'
  +(S.dishes||[]).map(function(d){return '<option value="'+d.id+'"'
    +(ep.giftDishId===d.id?" selected":"")+">"+esc(d.name)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>沉睡天数（没消费）</span><input id="mp-wakedays" type="number" min="0" value="'+(ep.wakeDays||"")+'"></label>'
  +'<label class="f"><span>邀请人奖励券（元）</span><input id="mp-inviter" type="number" min="0" value="'+(ep.inviterGift||"")+'"></label>'
  +'<label class="f"><span>被邀请人首单减（元）</span><input id="mp-invitee" type="number" min="0" value="'+(ep.inviteeGift||"")+'"></label>'
  +'<label class="f"><span>开卡赠余额（元）</span><input id="mp-openbal" type="number" min="0" value="'+(ep.openBalance||"")+'"></label>'
  +'<label class="f"><span>活动周期</span><select id="mp-cycle">'
  +[["","不周期"],["monthly","每月几号"],["weekly","每周几"],["daily","每天时段"]]
    .map(function(o){return '<option value="'+o[0]+'"'
     +((ep.cycleType||"")===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>周期日（每月几号/每周几0-6）</span><input id="mp-cycleday" type="number" min="0" max="31" value="'+(ep.cycleDay!=null?ep.cycleDay:"")+'"></label>'
  +'<label class="f"><span>消费赠送条件</span><select id="mp-cond">'
  +[["single","单次满额"],["every","每满额"],["accum","累计满额"],["count","消费次数"]]
    .map(function(o){return '<option value="'+o[0]+'"'
     +((ep.condType||"single")===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>消费次数门槛</span><input id="mp-condcount" type="number" min="0" value="'+(ep.condCount||"")+'"></label>'
  +'<label class="f"><span>赠送余额（元）</span><input id="mp-giftbal" type="number" min="0" value="'+(ep.giftBalance||"")+'"></label>'
  +'<label class="f"><span>赠送成长值</span><input id="mp-giftgrowth" type="number" min="0" value="'+(ep.giftGrowth||"")+'"></label>'
  +'<label class="f"><span>生日范围</span><select id="mp-brange">'
  +[["day","当天"],["week","当周"],["month","当月"]]
    .map(function(o){return '<option value="'+o[0]+'"'
     +((ep.birthdayRange||"day")===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>生日提前发奖天数</span><input id="mp-baward" type="number" min="0" value="'+(ep.birthdayAwardAhead||"")+'"></label>'
  +'<label class="f"><span>签到天数门槛</span><input id="mp-signdays" type="number" min="0" value="'+(ep.signDays||"")+'"></label>'
  +'<label class="f"><span>赠菜价格（买2赠1）</span><select id="mp-giftmode">'
  +'<option value="low"'+(ep.giftPriceMode==="high"?"":" selected")+'>赠低价菜</option>'
  +'<option value="high"'+(ep.giftPriceMode==="high"?" selected":"")+'>赠高价菜</option></select></label>'
  +'<label class="f"><span>N件X元 件数N</span><input id="mp-nqty" type="number" min="0" value="'+(ep.nQty||"")+'"></label>'
  +'<label class="f"><span>N件X元 价格X</span><input id="mp-nprice" type="number" min="0" value="'+(ep.nPrice||"")+'"></label>'
  +'<label class="f"><span>换购价（元）</span><input id="mp-swapprice" type="number" min="0" value="'+(ep.swapPrice||"")+'"></label>'
  +'<label class="f"><span>储值免单倍数（充订单额N倍）</span><input id="mp-rcmult" type="number" min="0" step="0.5" value="'+(ep.rechargeMultiple||"")+'"></label>'
  +'<label class="f"><span>适用门店</span><select id="mp-store"><option value="全部">全部门店</option>'
  +(S.storeAccounts||[]).map(function(x){return '<option value="'+x.id+'"'
    +(ep.storeScope===x.id?" selected":"")+">"+esc(x.storeName||x.name||x.id)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>储值余额限制（元）</span><input id="mp-balmin" type="number" min="0" value="'+(ep.balanceMin||"")+'"></label>'
  +'<label class="f"><span>奖励范围</span><select id="mp-rewardscope">'
  +'<option value=""'+(ep.rewardScope?"":" selected")+'>整单金额</option>'
  +'<option value="cash"'+(ep.rewardScope==="cash"?" selected":"")+'>现金消费（不含券/积分抵扣）</option>'
  +'<option value="cashBalance"'+(ep.rewardScope==="cashBalance"?" selected":"")+'>现金+储值消费</option></select></label>'
  +'<label class="f"><span>按卡类别</span><select id="mp-cardtype">'
  +["全部","个人卡","企业卡","家庭卡"].map(function(o){
    return "<option"+((ep.cardType||"全部")===o?" selected":"")+">"+o+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>分群客群（标签/客群名）</span><input id="mp-seg" value="'+esc(ep.segName||"")+'"></label>'
  +'<label class="f"><span>权益包每张间隔天数</span><input id="mp-packgap" type="number" min="0" value="'+(ep.packGapDays||"")+'"></label>'
  +pickChecks("mp-prizes","抽奖奖项（最多选8个）",["免单","8折券","满100减20券","满50减10券","赠招牌菜","赠凉菜","赠饮料","100积分","谢谢参与"],ep.prizes,true)
  +'<label class="f"><span>充值送等级</span><select id="mp-giftlevel"><option value="">不送</option>'
  +memberLevelsSorted().map(function(l){return "<option"
    +(ep.giftLevel===l.name?" selected":"")+">"+esc(l.name)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>送等级期限（天）</span><input id="mp-giftleveldays" type="number" min="0" value="'+(ep.giftLevelDays||"")+'"></label>'
  +'<label class="f"><span>助力返现比例（%）</span><input id="mp-cashback" type="number" min="0" value="'+(ep.cashbackPct||"")+'"></label>'
  +'<label class="f"><span>分销佣金比例（%）</span><input id="mp-commission" type="number" min="0" value="'+(ep.commissionPct||"")+'"></label>'
  +'<label class="f wide"><span>活动说明</span><input id="mp-desc" aria-label="活动说明" placeholder="" value="'+esc(ep.desc||"")+'"></label>'
  +"</div>"
  +'<div class="row" style="margin-top:14px"><label class="switch"><input type="checkbox" id="mp-on"'+((mpDraft&&mpDraft.on===false)?"":" checked")+'> 启用这个活动</label><button class="btn pri big" data-act="mp-add">'+(mpEditId?"保存会员活动修改":mpDraft?"保存复制的会员活动":"新建会员活动")+'</button>'
  +(mpEditId?'<button class="btn big" data-act="mp-edit-cancel">取消编辑</button>':"")
  +'<span class="muted">保存后生效</span></div>'})()+'</div>';
 /* 业务小能手：生日/券到期/会员到期提醒 + 高价值洞察 + 到店提醒 */
 var bdays=S.members.filter(function(m){
   var d=mpBirthdayDiff(m);return d!=null&&d>=-7&&d<=0});
 var expCoupons=[];
 S.members.forEach(function(m){(m.coupons||[]).forEach(function(c){
   if(!c.used&&c.expireAt){var dd=Math.round(
     (new Date(c.expireAt)-new Date(localToday()))/86400000);
    if(dd>=0&&dd<=7)expCoupons.push({m:m,c:c,dd:dd})}})});
 var expLevels=S.members.filter(function(m){
   if(!m.levelExpireAt)return false;
   var dd=Math.round((new Date(m.levelExpireAt)-new Date(localToday()))/86400000);
   return dd>=0&&dd<=30});
 var wakeList=S.members.filter(function(m){
   return memDaysSince(memBillStats(m).last||m.joinedAt)>=(S.memberRules.wakeDays||30)});
 var hv=S.members.slice().sort(function(a,b){
   return (b.totalSpent||0)-(a.totalSpent||0)}).slice(0,5);
 function favDish(m){var cnt={};
   S.bills.forEach(function(b){if(!memberOwnsBill(m,b)||b.voided)return;
     (b.items||[]).forEach(function(i){cnt[i.name]=(cnt[i.name]||0)+i.qty})});
   var best="",bn=0;Object.keys(cnt).forEach(function(k){
     if(cnt[k]>bn){bn=cnt[k];best=k}});
   return best?best+" x"+bn:"—"}
 function freq(m){var n=S.bills.filter(function(b){
     return memberOwnsBill(m,b)&&!b.voided}).length;
   return n+" 单"}
 h+='<div class="card" id="memberHelper" style="margin-top:16px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">业务小能手</h3>'
  +'<span class="badge b-gray">企业微信未授权</span></div>'
  +'<div class="mp-meta" style="margin-top:10px">'
  +'<span class="badge">7天内生日 '+bdays.length+" 人</span>"
  +'<span class="badge">7天内券到期 '+expCoupons.length+" 张</span>"
  +'<span class="badge">30天内等级到期 '+expLevels.length+" 人</span>"
  +'<span class="badge">到店提醒（沉睡） '+wakeList.length+" 人</span>"
  +'<span class="badge">权益卡到期提醒 '
  +S.members.reduce(function(n,m){return n+(m.cards||[]).filter(function(c){
     if(!c.expireAt||c.status==="已退款")return false;
     var dd=Math.round((new Date(c.expireAt)-new Date(localToday()))/86400000);
     return dd>=0&&dd<=(c.remindDays!=null?c.remindDays:7)}).length},0)
  +" 张</span></div>"
  +bdays.slice(0,10).map(function(m){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(m.name)
     +'</b><div class="muted">生日 '+esc(String(m.birthday).slice(-5))
     +" · "+esc(maskPhone(m.phone||""))+"</div></div>"
     +'<span class="badge b-free">生日提醒</span></div>'}).join("")
  +expCoupons.slice(0,10).map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.m.name)
     +'</b><div class="muted">「'+esc(x.c.name)+"」"+x.dd+"天后到期</div></div>"
     +'<span class="badge b-res">券到期</span></div>'}).join("")
  +expLevels.slice(0,10).map(function(m){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(m.name)
     +'</b><div class="muted">'+esc(m.level)+"等级 "+esc(m.levelExpireAt)
     +"到期</div></div>"
     +'<span class="badge b-res">会员到期</span></div>'}).join("")
  +'<h3 style="margin:16px 0 8px;font-size:17px">高价值会员洞察</h3>'
  +hv.map(function(m){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(m.name)
     +'</b><div class="muted">累计消费 '+(m.totalSpent||0)
     +" · 消费 "+freq(m)+" · 常吃 "+esc(favDish(m))
     +" · 成长值 "+(m.growth||0)+"</div></div>"
     +'<span class="badge">'+esc(m.level)+"</span></div>"}).join("")
  +"</div>";
 return h;
}
var memSearchQ="",memLevelF="全部等级",memCardF="全部状态";
var memPage=1;var MEM_PAGE_SIZE=50;
var memRepRange="30",memRepLevel="全部",memRepStore="current";
function memRepFrom(){
 var t=localToday();
 if(memRepRange==="today")return t;
 if(memRepRange==="7")return daysAgo(6);
 if(memRepRange==="30")return daysAgo(29);
 if(memRepRange==="month")return t.slice(0,8)+"01";
 return "0000-01-01"}
function memRepLabel(){
 return {today:"今日","7":"近7天","30":"近30天",month:"本月",all:"全部"}[memRepRange]||"近30天"}
function memberReportData(){
 ensureMemberCfg();
 var from=memRepFrom(),todayStr=localToday();
 var lvOn=memRepLevel!=="全部";
 var ms=S.members.filter(function(m){return !lvOn||m.level===memRepLevel});
 var byId={},byPhone={};
 S.members.forEach(function(m){byId[m.id]=m;byPhone[m.phone]=m});
 function inLv(m){return !lvOn||(m&&m.level===memRepLevel)}
 var led=allMemberLedger().filter(function(x){
  return String(x.time||"").slice(0,10)>=from&&inLv(byId[x.memberId]||byPhone[x.phone])});
 function ledSum(type,f){return led.filter(function(x){return x.type===type})
  .reduce(function(s,x){return s+f(x)},0)}
 var rechargeN=led.filter(function(x){return x.type==="储值"}).length;
 var rechargeAmt=ledSum("储值",function(x){return x.amount||0});
 var giftAmt=ledSum("储值赠送",function(x){return x.amount||0});
 var balSpend=-ledSum("储值消费",function(x){return x.amount||0});
 var balAdj=ledSum("储值调整",function(x){return x.amount||0});
 var balTotal=ms.reduce(function(s,m){return s+(m.balance||0)},0);
 var giftBal=ms.reduce(function(s,m){return s+(m.giftBalance||0)},0);
 var balPeople=ms.filter(function(m){return (m.balance||0)>0}).length;
 var bills=S.bills.filter(function(b){
  return !b.voided&&billBizDate(b)>=from&&b.memberPhone&&inLv(byPhone[b.memberPhone])});
 var allBills=S.bills.filter(function(b){return !b.voided&&billBizDate(b)>=from});
 var spendAmt=bills.reduce(function(s,b){return s+(b.paid||0)},0);
 var allAmt=allBills.reduce(function(s,b){return s+(b.paid||0)},0);
 var spendMap={};
 bills.forEach(function(b){
  if(!spendMap[b.memberPhone])spendMap[b.memberPhone]={name:b.memberName||"会员",phone:b.memberPhone,n:0,amt:0};
  spendMap[b.memberPhone].n++;spendMap[b.memberPhone].amt+=b.paid||0});
 var spenders=Object.keys(spendMap).map(function(k){return spendMap[k]})
  .sort(function(a,b){return b.amt-a.amt});
 var repeatN=spenders.filter(function(x){return x.n>=2}).length;
 var ptsIn=led.filter(function(x){return (x.points||0)>0})
  .reduce(function(s,x){return s+x.points},0);
 var ptsOut=-led.filter(function(x){return (x.points||0)<0})
  .reduce(function(s,x){return s+x.points},0);
 var ptsExchange=-ledSum("积分兑换",function(x){return x.points||0});
 var ptsDeduct=-ledSum("积分抵扣",function(x){return x.points||0});
 var ptsTotal=ms.reduce(function(s,m){return s+(m.points||0)},0);
 var ptsPeople=ms.filter(function(m){return (m.points||0)>0}).length;
 var levels=memberLevelsSorted().map(function(l){
  var lm=S.members.filter(function(m){return m.level===l.name});
  var spent=lm.reduce(function(s,m){return s+(m.totalSpent||0)},0);
  return{name:l.name,n:lm.length,
   pct:S.members.length?lm.length/S.members.length*100:0,
   spent:spent,avg:lm.length?spent/lm.length:0,
   bal:lm.reduce(function(s,m){return s+(m.balance||0)},0),
   cardFee:lm.reduce(function(s,m){return s+(m.cardFee||0)},0)}});
 var cardFeeN=led.filter(function(x){return x.type==="开卡费"}).length;
 var cardFeeAmt=ledSum("开卡费",function(x){return x.amount||0});
 var upgradeN=led.filter(function(x){return x.type==="升级"}).length;
 var newN=ms.filter(function(m){return (m.joinedAt||"")>=from}).length;
 var month=todayStr.slice(0,7),md=todayStr.slice(5);
 function mdOf(m){return (m.birthday||"").slice(5)}
 var birthMonth=ms.filter(function(m){return (m.birthday||"").slice(5,7)===month.slice(5)})
  .sort(function(a,b){return mdOf(a)<mdOf(b)?-1:1});
 var nowMs=new Date(todayStr+"T00:00:00").getTime();
 function daysToBirth(m){
  if(!m.birthday)return 999;
  var md=m.birthday.slice(5),y=+todayStr.slice(0,4);
  var d1=new Date(y+"-"+md+"T00:00:00");
  if(d1.getTime()<nowMs)d1=new Date((y+1)+"-"+md+"T00:00:00");
  return Math.round((d1.getTime()-nowMs)/86400000)}
 var in30=ms.filter(function(m){return daysToBirth(m)<=30})
  .sort(function(a,b){return daysToBirth(a)-daysToBirth(b)});
 var lastBill={};
 S.bills.forEach(function(b){
  if(b.memberPhone&&!b.voided&&(!lastBill[b.memberPhone]||b.date>lastBill[b.memberPhone]))
   lastBill[b.memberPhone]=b.date});
 var churn=ms.map(function(m){
  var last=m.lastVisit||lastBill[m.phone]||m.joinedAt||"";
  var days=last?Math.floor((nowMs-new Date(last+"T00:00:00").getTime())/86400000):9999;
  return{m:m,last:last,days:days,never:!(m.totalSpent>0)&&!lastBill[m.phone]}})
  .sort(function(a,b){return b.days-a.days});
 return{from:from,label:memRepLabel(),level:memRepLevel,ms:ms,led:led,
  rechargeN:rechargeN,rechargeAmt:rechargeAmt,giftAmt:giftAmt,balSpend:balSpend,
  balAdj:balAdj,balTotal:balTotal,giftBal:giftBal,balPeople:balPeople,
  bills:bills,spendAmt:spendAmt,allAmt:allAmt,spenders:spenders,repeatN:repeatN,
  ptsIn:ptsIn,ptsOut:ptsOut,ptsExchange:ptsExchange,ptsDeduct:ptsDeduct,
  ptsTotal:ptsTotal,ptsPeople:ptsPeople,levels:levels,upgradeN:upgradeN,newN:newN,
  cardFeeN:cardFeeN,cardFeeAmt:cardFeeAmt,
  birthMonth:birthMonth,in30:in30,churn:churn,
  churn30:churn.filter(function(x){return x.days>=30}).length,
  churn60:churn.filter(function(x){return x.days>=60}).length,
  churn90:churn.filter(function(x){return x.days>=90}).length,
  neverN:churn.filter(function(x){return x.never}).length,
  unused:ms.reduce(function(s,m){
   return s+(m.coupons||[]).filter(function(c){return !c.used}).length},0)}}
function memberReportHtml(){
 var d=memberReportData();
 function kpi(l,v,s){return '<div class="card"><div class="l">'+l+'</div><div class="v">'+v
  +'</div><div class="s">'+s+"</div></div>"}
 function sec(t){return '<h3 style="margin:24px 0 8px">'+t+"</h3>"}
 var h='<div class="card" id="memberReport" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员报表</h3>'
  +'<span class="muted">'+d.label+(d.level!=="全部"?" · "+esc(d.level):"")+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="member-report-export">导出会员报表 Excel</button>'
  +'<button class="btn" data-act="member-report-print">打印会员报表</button></div>'
  +'<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'
  +[["today","今日"],["7","近7天"],["30","近30天"],["month","本月"],["all","全部"]]
   .map(function(r){return '<button class="chip'+(memRepRange===r[0]?" on":"")
    +'" data-act="memrep-range" data-id="'+r[0]+'">'+r[1]+"</button>"}).join("")
  +'<span style="width:14px"></span>'
  +["全部"].concat(memberLevelsSorted().map(function(l){return l.name}))
   .map(function(n){return '<button class="chip'+(memRepLevel===n?" on":"")
    +'" data-act="memrep-level" data-id="'+esc(n)+'">'+esc(n)+"</button>"}).join("")
  +"</div>"
  +'<div class="kpi" style="margin-top:16px">'
  +kpi("会员人数",d.ms.length+" 人",d.label+"新增 "+d.newN+" 人 · 升级 "+d.upgradeN+" 人")
  +kpi("储值余额合计",money(d.balTotal),"其中赠送 "+money(d.giftBal)+" · "+d.balPeople+" 人有余额")
  +kpi(d.label+"储值到账",money(d.rechargeAmt+d.giftAmt),
   "充值 "+d.rechargeN+" 笔 "+money(d.rechargeAmt)+" · 赠送 "+money(d.giftAmt))
  +kpi(d.label+"会员消费",money(d.spendAmt),
   d.bills.length+" 单 · 占全部营业额 "+(d.allAmt?(d.spendAmt/d.allAmt*100).toFixed(1):0)+"%")
  +kpi("积分余额合计",d.ptsTotal+" 分",d.ptsPeople+" 人有积分 · 未用券 "+d.unused+" 张")
  +kpi(d.label+"开卡费",money(d.cardFeeAmt),"开卡 "+d.cardFeeN+" 笔")
  +kpi("流失预警",d.churn30+" 人","30天未到店 · 60天 "+d.churn60+" 人 · 90天 "+d.churn90+" 人")
  +"</div>"
  +sec("储值报表 · "+d.label)
  +'<div class="info-grid">'
  +[["充值笔数",d.rechargeN+" 笔"],["充值金额",money(d.rechargeAmt)],
    ["赠送金额",money(d.giftAmt)],["储值消费",money(d.balSpend)],
    ["储值调整净额",money(d.balAdj)],["期末余额合计",money(d.balTotal)],
    ["赠送余额",money(d.giftBal)],["有余额人数",d.balPeople+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +sec("消费报表 · "+d.label)
  +'<div class="info-grid">'
  +[["会员订单",d.bills.length+" 单"],["会员消费额",money(d.spendAmt)],
    ["客单价",d.bills.length?money(d.spendAmt/d.bills.length):"—"],
    ["消费会员",d.spenders.length+" 人"],
    ["复购会员（2单以上）",d.repeatN+" 人"],
    ["复购率",d.spenders.length?(d.repeatN/d.spenders.length*100).toFixed(0)+"%":"—"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +(d.spenders.length?'<table style="margin-top:10px"><tr><th>消费排行</th><th>手机号</th><th>订单</th><th>消费额</th></tr>'
   +d.spenders.slice(0,10).map(function(x,i){
     return "<tr><td><b>"+(i+1)+". "+esc(x.name)+"</b></td><td class=\"rep-phone\">"+esc(x.phone||"")
      +"</td><td>"+x.n+' 单</td><td class="money">'+money(x.amt)+"</td></tr>"}).join("")
   +"</table>":'<p class="muted">'+d.label+'暂无会员消费</p>')
  +sec("积分报表 · "+d.label)
  +'<div class="info-grid">'
  +[["发放积分",d.ptsIn+" 分"],["消耗积分",d.ptsOut+" 分"],
    ["其中积分兑换",d.ptsExchange+" 分"],["其中积分抵扣",d.ptsDeduct+" 分"],
    ["净增积分",(d.ptsIn-d.ptsOut)+" 分"],["积分余额合计",d.ptsTotal+" 分"],
    ["有积分人数",d.ptsPeople+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +sec("等级报表")
  +'<table><tr><th>等级</th><th>人数</th><th>占比</th><th>累计消费</th><th>人均累计</th><th>储值余额</th><th>开卡费</th></tr>'
  +d.levels.map(function(l){
    return "<tr><td><b>"+esc(l.name)+"</b></td><td>"+l.n+" 人</td><td>"
     +l.pct.toFixed(1)+'%</td><td class="money">'+money(l.spent)
     +'</td><td class="money">'+money(l.avg)+'</td><td class="money">'
     +money(l.bal)+'</td><td class="money">'+money(l.cardFee||0)+"</td></tr>"}).join("")
  +"</table>"
  +'<p class="muted">'+d.label+"升级 "+d.upgradeN+" 人 · 新增会员 "+d.newN+" 人</p>"
  +sec("生日报表")
  +'<p>本月生日 <b>'+d.birthMonth.length+'</b> 人 · 未来30天生日 <b>'+d.in30.length+"</b> 人</p>"
  +(d.in30.length?'<table><tr><th>会员</th><th>生日</th><th>等级</th><th>余额</th><th>积分</th></tr>'
   +d.in30.slice(0,15).map(function(m){
     return "<tr><td><b>"+esc(m.name)+"</b></td><td>"+esc((m.birthday||"").slice(5))
      +"</td><td>"+esc(m.level)+'</td><td class="money">'+money(m.balance||0)
      +"</td><td>"+(m.points||0)+" 分</td></tr>"}).join("")+"</table>"
   :'<p class="muted">未来30天暂无会员生日</p>')
  +sec("流失报表")
  +'<div class="info-grid">'
  +[["30天未到店",d.churn30+" 人"],["60天未到店",d.churn60+" 人"],
    ["90天未到店",d.churn90+" 人"],["从未消费",d.neverN+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +(d.churn30?'<table style="margin-top:10px"><tr><th>会员</th><th>等级</th><th>上次到店</th><th>未到店</th><th>累计消费</th><th>余额</th></tr>'
   +d.churn.filter(function(x){return x.days>=30}).slice(0,15).map(function(x){
     return "<tr><td><b>"+esc(x.m.name)+"</b></td><td>"+esc(x.m.level)+"</td><td>"
      +esc(x.last||"—")+"</td><td>"+x.days+' 天</td><td class="money">'
      +money(x.m.totalSpent||0)+'</td><td class="money">'+money(x.m.balance||0)
      +"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无30天未到店的会员</p>')
  +sec("最近会员流水 · "+d.label)
  +(d.led.length?d.led.slice(0,15).map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.type)+" · "+esc(x.name)
      +"</b><div class=\"muted\">"+esc(x.time)+(x.note?" · "+esc(x.note):"")
      +"</div></div>"
      +((x.amount||0)?'<span class="money">'+((x.amount>0)?"+":"")+money(x.amount)+"</span>":"")
      +((x.points||0)?'<span class="badge b-res">'+((x.points>0)?"+":"")+x.points+" 分</span>":"")
      +"</div>"}).join("")
   :'<p class="muted">'+d.label+"暂无会员流水</p>")
  +"</div>";
 return h}
function mpGroups(){ensureMemberCfg();if(!Array.isArray(S.memberRules.priceGroups))S.memberRules.priceGroups=[];return S.memberRules.priceGroups}
function mpGroupOf(m){if(!m||!m.mpGroupId)return null;return mpGroups().filter(function(g){return g.id===m.mpGroupId})[0]||null}
function mpDishPrice(d,m){var g=mpGroupOf(m);if(g&&g.rate>0&&g.rate<10&&(!Array.isArray(g.dishIds)||g.dishIds.indexOf(d.id)>=0))return Math.round(d.price*g.rate*10)/100;return d.member}
function mpGroupOptions(sel){return '<option value="">不分组（逐道会员价）</option>'+mpGroups().map(function(g){
 return '<option value="'+esc(g.id)+'"'+(g.id===sel?" selected":"")+">"+esc(g.name)+" "+g.rate+"折</option>"}).join("")}
function mpgSelCount(){var n=document.querySelectorAll(".mpg-dish:checked").length;
 var c=document.getElementById("mpg-sel-count");if(c)c.textContent="已选 "+n+"/"+document.querySelectorAll(".mpg-dish").length+" 道"}
function mpgDishFilter(){var q=((document.getElementById("mpg-search")||{}).value||"").trim();
 document.querySelectorAll("#mpg-dish-list label[data-mpg-name]").forEach(function(l){
  l.style.display=(!q||l.getAttribute("data-mpg-name").indexOf(q)>=0)?"flex":"none"})}
function memberPriceFilter(src){
 var q=((document.getElementById("mp-search")||{}).value||"").trim();
 var bc=document.getElementById("mp-cat"),fc=document.getElementById("mp-filter-cat");
 var cat=(src==="batch"?(bc||{}).value:(fc||{}).value)||"全部";
 if(bc)bc.value=cat;if(fc)fc.value=cat;window._mpCat=cat;
 var n=0,shown={};
 document.querySelectorAll("#memberPrice tr[data-mp-name]").forEach(function(tr){
  var ok=(cat==="全部"||tr.getAttribute("data-mp-cat")===cat)
   &&(!q||tr.getAttribute("data-mp-name").indexOf(q)>=0);
  tr.style.display=ok?"":"none";if(ok){n++;shown[tr.getAttribute("data-mp-cat")]=1}});
 var c=document.getElementById("mp-count");
 if(c)c.textContent="显示 "+n+" 道菜"}
function memberPriceHtml(){
 var cats=["全部"].concat(S.cats);
 var mpCat=(window._mpCat&&cats.indexOf(window._mpCat)>=0)?window._mpCat:"全部";
 var mpShown=S.dishes.filter(function(d){return mpCat==="全部"||d.cat===mpCat}).length;
 var h='<div class="card" id="memberPrice" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员价设置</h3>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="member-price-save">保存会员价</button></div>'
  +'<div class="row" style="margin:6px 0 14px"><b>批量设置</b>'
  +'<select id="mp-cat" aria-label="批量分类" onchange="memberPriceFilter(\'batch\')">'+cats.map(function(c){
    return "<option"+(c===mpCat?" selected":"")+">"+esc(c)+"</option>"}).join("")+"</select>"
  +'<span>会员价 = 原价 ×</span><input id="mp-rate" type="number" step="0.1" value="9" style="width:90px"><span>折</span>'
  +'<button class="btn" data-act="member-price-batch">批量生成</button></div>'
  +'<p class="muted" style="margin:0 0 10px">批量按分类打折生成，或下面搜菜逐道填会员价。</p>'
  +(function(){var gs=mpGroups();var pv=window._mpPreviewGroup||"";
    return '<div style="border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 12px">'
    +'<div class="row"><b style="font-size:17px">会员价分组</b><span class="muted">每组一个名字一个折扣，会员选了组结账按组折扣算</span></div>'
    +(gs.length?gs.map(function(g){var cnt=S.members.filter(function(m){return m.mpGroupId===g.id}).length;
      return '<div class="row" style="margin-top:10px;flex-wrap:wrap"><input id="mpg-name-'+g.id+'" value="'+esc(g.name)+'" style="width:170px" aria-label="分组名字">'
      +'<input id="mpg-rate-'+g.id+'" type="number" step="0.1" min="0.1" max="9.9" value="'+g.rate+'" style="width:90px" aria-label="分组折扣"><span>折</span>'
      +'<span class="muted">'+cnt+' 个会员</span>'
      +'<button class="btn" data-act="mp-group-save" data-id="'+g.id+'">保存</button>'
      +'<button class="btn" data-act="mp-group-preview" data-id="'+g.id+'">看这组菜价</button>'
      +'<button class="btn" data-act="mp-group-dishes" data-id="'+g.id+'">选打折菜（'+(Array.isArray(g.dishIds)?g.dishIds.length:S.dishes.length)+'/'+S.dishes.length+'）</button>'
      +'<button class="btn" data-act="mp-group-copy" data-id="'+g.id+'">复制分组</button>'
      +'<button class="btn red" data-act="mp-group-del" data-id="'+g.id+'">删除</button></div>'}).join("")
     :'<p class="muted" style="margin:8px 0 0">还没有分组，如老客户组 8 折、员工组 7 折。</p>')
    +(function(){var eg=gs.filter(function(g){return g.id===window._mpEditGroup})[0];if(!eg)return "";
      var sel=Array.isArray(eg.dishIds)?eg.dishIds:S.dishes.map(function(d){return d.id});
      return '<div style="border:1.5px solid #c9a45c;border-radius:12px;padding:12px 14px;margin-top:12px;background:#fffaf0">'
      +'<div class="row" style="flex-wrap:wrap"><b>'+esc(eg.name)+' '+eg.rate+'折 · 选打折菜</b>'
      +'<span class="muted" id="mpg-sel-count">已选 '+sel.length+'/'+S.dishes.length+' 道</span><span class="grow"></span>'
      +'<button class="btn" data-act="mpg-all">全部菜全选</button>'
      +'<button class="btn" data-act="mpg-invert">反选</button>'
      +'<button class="btn" data-act="mpg-none">清空</button>'
      +'<button class="btn pri" data-act="mpg-dishes-save" data-id="'+eg.id+'">保存勾选</button></div>'
      +'<div class="row" style="margin-top:10px;flex-wrap:wrap"><input id="mpg-search" placeholder="搜菜名批量勾" style="width:220px" oninput="mpgDishFilter()">'
      +'<button class="btn" data-act="mpg-search-check">搜到的全勾上</button>'
      +S.cats.map(function(cat){return '<span><button class="mini" data-act="mpg-cat-all" data-v="'+esc(cat)+'">全选'+esc(cat)+'</button>'
        +'<button class="mini" data-act="mpg-cat-none" data-v="'+esc(cat)+'">取消'+esc(cat)+'</button></span>'}).join("")
      +'</div><div id="mpg-dish-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px;margin-top:12px;max-height:340px;overflow:auto">'
      +S.dishes.map(function(d){return '<label data-mpg-name="'+esc(d.name)+'" data-mpg-cat="'+esc(d.cat)+'" style="display:flex;gap:8px;align-items:center;padding:7px 9px;border:1px solid var(--line);border-radius:9px;background:#fff">'
        +'<input type="checkbox" class="mpg-dish" value="'+d.id+'"'+(sel.indexOf(d.id)>=0?" checked":"")+' onchange="mpgSelCount()" style="width:20px;height:20px">'
        +'<span><b>'+esc(d.name)+'</b> <span class="muted">'+esc(d.cat)+' '+money(d.price)+'</span></span></label>'}).join("")
      +'</div></div>'})()
    +'<div class="row" style="margin-top:12px;flex-wrap:wrap"><input id="mpg-new-name" placeholder="新分组名字，如 老客户组" style="width:200px">'
    +'<input id="mpg-new-rate" type="number" step="0.1" min="0.1" max="9.9" placeholder="折扣，如 8" style="width:120px"><span>折</span>'
    +'<button class="btn pri" data-act="mp-group-add">新建分组</button></div></div>'})()
  +(window._mpMsg?'<div id="mp-msg" style="margin:0 0 12px;padding:12px 14px;border:2px solid #c9a45c;border-radius:10px;background:#fff3cf;color:#3a2a08;font-weight:700">'
   +esc(window._mpMsg)+"</div>":"")
  +'<div class="row" style="margin:0 0 12px;flex-wrap:wrap">'
  +'<input id="mp-search" placeholder="搜菜名" aria-label="搜菜名" oninput="memberPriceFilter()" style="width:240px">'
  +'<select id="mp-filter-cat" aria-label="分类筛选" onchange="memberPriceFilter()">'
  +cats.map(function(c){return "<option>"+esc(c)+"</option>"}).join("")+"</select>"
  +'<span class="muted" id="mp-count">显示 '+S.dishes.length+' 道菜</span></div>'
  +'<table><tr><th>菜名</th><th>分类</th><th>原价</th><th>会员价</th><th>会员省</th>'
  +(window._mpPreviewGroup?'<th>'+esc((mpGroups().filter(function(g){return g.id===window._mpPreviewGroup})[0]||{}).name||"分组")+'价</th>':"")+'</tr>'
  +(function(){var order=S.cats.slice();
    S.dishes.forEach(function(d){if(order.indexOf(d.cat)<0)order.push(d.cat)});
    return order.map(function(cat){
     var list=S.dishes.filter(function(d){return d.cat===cat});
     if(!list.length)return "";
     var gshow=(mpCat==="全部"||mpCat===cat);
     return list.map(function(d){var _chg=window._mpChanged&&window._mpChanged[d.id];
       var st=(_chg?"background:#ffe9b0;color:#d92d20;font-weight:800;":"")+(gshow?"":"display:none");
       return '<tr data-mp-name="'+esc(d.name)+'" data-mp-cat="'+esc(d.cat)+'"'
        +(st?' style="'+st+'"':"")+'><td>'+esc(d.name)+"</td><td>"+esc(d.cat)+"</td><td>"
        +money(d.price)+(d.weighed?"/"+esc(d.unit||"斤"):"")+"</td><td>"
        +'<input id="mprice-'+d.id+'" type="number" step="0.1" min="0" value="'+d.member
        +'" style="width:120px'+(_chg?";color:#d92d20;font-weight:800":"")+'" aria-label="'+esc(d.name)+'会员价"></td><td>'
        +(d.price>d.member?money(d.price-d.member):"—")+"</td>"
        +(window._mpPreviewGroup?(function(){var g=mpGroups().filter(function(x){return x.id===window._mpPreviewGroup})[0];
           return "<td>"+(g&&(!Array.isArray(g.dishIds)||g.dishIds.indexOf(d.id)>=0)?money(Math.round(d.price*g.rate*10)/100):"—")+"</td>"})():"")
        +"</tr>"}).join("")}).join("")})()
  +"</table></div>";
 return h;
}
var memDetailTx="全部";
function showMemberDetail(id){
 ensureMemberCfg();
 var md=memberById(id);if(!md)return;
 var tx=memDetailTx||"全部";
 var allLed=allMemberLedger()
  .filter(function(x){return memberOwnsLedger(md,x)});
 var mbills=S.bills.filter(function(b){
  return memberOwnsBill(md,b)&&!b.voided})
  .sort(function(a,b){return (b.date+b.time)<(a.date+a.time)?-1:1});
 var balLed=allLed.filter(function(x){
  return (x.amount||0)!==0
   &&["储值","储值赠送","储值消费","储值调整","储值充值","退款退余额",
     "积分兑换","活动赠余额","开卡礼余额","入会赠送","储值返现",
     "储值助力返现","储值分销","礼品卡","权益卡退款","导入开卡",
     "会员导入","余额调整"].indexOf(x.type)>=0});
 var ptsLed=allLed.filter(function(x){return (x.points||0)!==0});
 var couponLed=allLed.filter(function(x){
  return ["用券","权益卡核销","退券","发券"].indexOf(x.type)>=0});
 function chip(v){
  var on=tx===v;
  return '<button data-act="mem-detail-tx" data-id="'+id+'" data-v="'+v
   +'" style="padding:8px 16px;border-radius:999px;cursor:pointer;font-size:15px;'
   +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")
   +';background:'+(on?"#d9b96f":"transparent")
   +';color:'+(on?"#1a1408":"inherit")+'">'+v+"</button>"}
 var h="<h2>会员详情 · "+esc(md.name)+"</h2>"
  +'<div class="info-grid">'
  +'<div><div class="l">等级</div><div class="v">'+esc(md.level)+"</div></div>"
  +'<div><div class="l">本金余额</div><div class="v">'+money(md.balance-(md.giftBalance||0))+"</div></div>"
  +'<div><div class="l">赠送余额</div><div class="v">'+money(md.giftBalance||0)+"</div></div>"
  +'<div><div class="l">积分</div><div class="v">'+md.points+"</div></div>"
  +'<div><div class="l">累计消费</div><div class="v">'+money(memberSpentBills(md))+"</div></div>"
  +'<div><div class="l">消费单数</div><div class="v">'+mbills.length+" 单</div></div>"
  +'<div><div class="l">会员卡号</div><div class="v" style="font-size:14px">'+esc(md.cardNo)+"</div></div>"
  +'<div><div class="l">卡状态</div><div class="v">'+esc(md.cardStatus)+"</div></div>"
  +'<div><div class="l">性别</div><div class="v">'+esc(md.gender||"—")+"</div></div>"
  +'<div><div class="l">开卡费</div><div class="v">'+money(md.cardFee||0)+(md.cardFeeMethod?" · "+esc(md.cardFeeMethod):"")+"</div></div>"
  +'<div><div class="l">地址</div><div class="v" style="font-size:14px">'+esc(md.address||"—")+"</div></div>"
  +'<div><div class="l">备注</div><div class="v" style="font-size:14px">'+esc(md.note||"—")+"</div></div></div>"
  +'<div class="cols"><label class="f"><span>姓名</span><input id="md-name" value="'+esc(md.name)+'"></label>'
  +'<label class="f"><span>手机号</span><input id="md-phone" value="'+esc(md.phone)+'"></label>'
  +'<label class="f"><span>性别</span><select id="md-gender" aria-label="性别">'
  +["男","女"].map(function(g){return '<option'+(md.gender===g?" selected":"")+">"+g+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>生日</span><input id="md-birthday" type="date" value="'
  +(md.birthday&&md.birthday.length>5?esc(md.birthday):"")+'"></label>'
  +'<label class="f"><span>等级</span><select id="md-level">'
  +memberLevelsSorted().map(function(l){
    return '<option'+(l.name===md.level?" selected":"")+">"+esc(l.name)+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>会员价分组</span><select id="md-mpgroup" aria-label="会员价分组">'+mpGroupOptions(md.mpGroupId||"")+'</select></label>'
  +pickChecks("md-tags","标签",tagPickOpts().slice(1).map(function(o){return o[0]}),(md.tags||[]).join(","),true)
  +'<label class="f"><span>卡类型</span><select id="md-cardtype">'
  +["个人卡","家庭卡","企业卡"].map(function(t){
    return '<option'+(md.cardType===t?" selected":"")+">"+t+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>企业/家庭名称</span><input id="md-company" value="'
  +esc(md.company||"")+'"></label>'
  +pickChecks("md-family","副卡（选会员）",(S.members||[]).filter(function(m){return m.id!==md.id}).map(function(m){return [m.phone,m.name+" "+m.phone]}),(md.familyPhones||[]).join(","),true)
  +'<label class="f"><span>黑名单原因</span><input id="md-black-reason" value="'
  +esc(md.blackReason||"")+'" placeholder="拉黑时填"></label>'
  +'<label class="f"><span>地址</span><input id="md-address" value="'
  +esc(md.address||"")+'" placeholder="地址（可不填）"></label>'
  +'<label class="f"><span>备注</span><input id="md-note" value="'
  +esc(md.note||"")+'" placeholder="备注（可不填）"></label>'
  +'</div>'
  +'<p class="muted">渠道 '+esc(md.source||"—")+" · 人群 "+esc(memSegment(md))
  +" · 标签 "+esc(memAutoTags(md).join("、")||"—")
  +(md.levelExpireAt?" · 等级到期 "+esc(md.levelExpireAt):"")
  +(md.pointsExpireAt?" · 积分到期 "+esc(md.pointsExpireAt):"")
  +(md.blacklist?" · <b>黑名单中</b>":"")+"</p>"
  +((md.pointsBatches||[]).filter(function(b){return +b.remain>0}).length
   ?'<p class="muted" id="points-batches">积分批次：'
    +(md.pointsBatches||[]).filter(function(b){return +b.remain>0})
     .map(function(b){return b.remain+"分（"+esc(b.earnedAt||"历史")
      +"得，"+(b.expireAt?esc(b.expireAt)+"到期":"长期")+"）"}).join(" · ")
    +"</p>":"")
  +'<div class="row"><button class="btn pri" data-act="member-detail-save" data-id="'+id+'">保存资料</button>'
  +(md.blacklist
    ?'<button class="btn" data-act="member-blacklist" data-id="'+id+'" data-v="0">移出黑名单</button>'
    :'<button class="btn danger" data-act="member-blacklist" data-id="'+id+'" data-v="1">加入黑名单</button>')
  +'<button class="btn" data-act="member-card" data-id="'+id+'">会员卡</button>'
  +'<button class="btn" data-act="member-recharge" title="储值 Ctrl+Shift+C" data-id="'+id+'">储值</button>'
  +'<button class="btn" data-act="member-balance-adjust" data-id="'+id+'">调整储值金额</button>'
  +'<button class="btn" data-act="member-points-adjust" data-id="'+id+'">积分增减</button>'
  +'<button class="btn" data-act="member-points" data-id="'+id+'">积分兑换</button>'
  +'<button class="btn" data-act="member-coupon-one" data-id="'+id+'">发券</button>'
  +'<button class="btn" data-act="member-sms-one" data-id="'+id+'">发短信</button>'
  +'<button class="btn danger" data-act="member-del" data-id="'+id+'">删除会员</button>'

  +'<h3 style="margin:22px 0 10px">交易记录</h3>'
  +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px">'
  +["全部","消费账单","储值流水","积分流水","券核销"].map(chip).join("")
  +"</div>";
 if(tx==="全部"||tx==="消费账单"){
  h+='<h3 style="margin:16px 0 8px">消费账单（'+mbills.length+' 单 · '
   +money(mbills.reduce(function(a,b){return a+(b.paid||0)},0))+'）</h3>'
   +(mbills.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>日期</th><th>单号</th><th>桌台</th><th>金额</th><th>支付方式</th>"
     +"<th>优惠抵扣</th><th>储值抵扣</th></tr>"
     +mbills.slice(0,100).map(function(b){
       return "<tr><td>"+esc(b.date)+" "+esc(b.time||"")+"</td><td>"+esc(b.id)
        +"</td><td>"+esc(b.label||"")+"</td><td>"+money(b.paid)
        +"</td><td>"+esc(b.method||"")+"</td><td>"
        +money((b.coupon||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.discAmt||0))
        +"</td><td>"+money(b.balUsed||0)+"</td></tr>"}).join("")
     +"</table></div>"
     +(mbills.length>100?'<p class="muted">只显示最近100单。</p>':"")
     :'<p class="muted">暂无消费账单</p>')}
 if(tx==="全部"||tx==="储值流水"){
  h+='<h3 style="margin:16px 0 8px">储值流水（'+balLed.length+' 条）</h3>'
   +(balLed.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>时间</th><th>类型</th><th>金额</th><th>余额</th><th>说明</th></tr>"
     +balLed.slice(0,100).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td>"+esc(x.type)+"</td><td>"
        +((x.amount>0?"+":"")+money(x.amount))+"</td><td>"
        +(x.balanceAfter==null?"—":money(x.balanceAfter))+"</td><td>"
        +esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
     +(balLed.length>100?'<p class="muted">只显示最近100条。</p>':"")
     :'<p class="muted">暂无储值流水</p>')}
 if(tx==="全部"||tx==="积分流水"){
  h+='<h3 style="margin:16px 0 8px">积分流水（'+ptsLed.length+' 条）</h3>'
   +(ptsLed.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>时间</th><th>类型</th><th>积分</th><th>积分余额</th><th>说明</th></tr>"
     +ptsLed.slice(0,100).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td>"+esc(x.type)+"</td><td>"
        +((x.points>0?"+":"")+x.points)+"</td><td>"
        +(x.pointsAfter==null?"—":x.pointsAfter)+"</td><td>"
        +esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
     +(ptsLed.length>100?'<p class="muted">只显示最近100条。</p>':"")
     :'<p class="muted">暂无积分流水</p>')}
 if(tx==="全部"||tx==="券核销"){
  var usedCoupons=(md.coupons||[]).filter(function(c){return c.used});
  h+='<h3 style="margin:16px 0 8px">券核销（'+couponLed.length+' 条）</h3>'
   +(couponLed.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>时间</th><th>类型</th><th>抵扣金额</th><th>说明</th></tr>"
     +couponLed.slice(0,100).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td>"+esc(x.type)+"</td><td>"
        +(x.amount?money(Math.abs(x.amount)):"—")+"</td><td>"
        +esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
     :'<p class="muted">暂无券核销记录</p>')
   +'<h3 style="margin:16px 0 8px">他的优惠券（已用 '+usedCoupons.length
   +' 张 · 未用 '+((md.coupons||[]).length-usedCoupons.length)+' 张）</h3>'
   +((md.coupons||[]).length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>券名</th><th>类型</th><th>门槛</th><th>抵扣</th><th>状态</th>"
     +"<th>发放</th><th>到期</th><th>来源</th></tr>"
     +md.coupons.map(function(c){
       return "<tr><td>"+esc(c.name)+"</td><td>"+esc(c.type||"满减券")
        +"</td><td>"+(c.threshold?"满"+c.threshold:"无门槛")+"</td><td>"
        +money(c.amount)+"</td><td>"
        +(c.used?"已用 "+esc(String(c.usedAt||"").slice(0,10))
          :(c.expireAt&&c.expireAt<localToday()?"已过期":"未用"))
        +"</td><td>"+esc(String(c.issuedAt||"").slice(0,10))+"</td><td>"
        +esc(c.expireAt||"")+"</td><td>"+esc(c.source||"")+"</td></tr>"}).join("")
     +"</table></div>"
     :'<p class="muted">暂无优惠券</p>')}
 h+='<div class="foot"><button class="btn" data-act="close">关闭</button></div>';
 showModal(h,true)}
function birthdayQueryDate(){return window._bdayDate||localToday()}
function birthdayMembersOn(dateStr){var md=String(dateStr||localToday()).slice(-5);
 return S.members.filter(function(m){return m.birthday&&String(m.birthday).slice(-5)===md})
  .sort(function(a,b){return String(a.name)<String(b.name)?-1:1})}
function memberBirthdaySmsHtml(){
 ensureMemberCfg();
 var qd=birthdayQueryDate();
 var soon=birthdayMembersOn(qd).map(function(m){return{m:m,d:birthdayInDays(m)}});
 var lvNames=["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name}));
 var h='<div class="cols"><div class="card" id="memberBirthday" style="border:1.5px solid var(--primary)">'
  +'<h3 style="font-size:19px">生日会员</h3>'
  +'<div class="row" style="margin:10px 0;flex-wrap:wrap;gap:8px;align-items:center">'
  +'<label class="f" style="margin:0"><span>生日日期</span>'
  +'<input id="bday-date" type="date" value="'+esc(qd)+'" aria-label="生日日期"></label>'
  +'<button class="btn pri" data-act="birthday-search">查询</button>'
  +'<button class="btn" data-act="birthday-today">今天</button>'
  +'<button class="btn" data-act="birthday-export">导出</button>'
  +'<button class="btn" data-act="birthday-print">打印</button>'
  +'<span class="muted">'+esc(qd)+' · 共 '+soon.length+' 人</span></div>'
  +(soon.length?soon.map(function(x){var m=x.m;
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(m.name)+'</b> '
     +'<span class="badge b-res">'+esc(m.level)+'</span>'
     +'<div class="muted">生日 '+esc(String(m.birthday).slice(-5))+" · "
     +(qd===localToday()?"就是今天":esc(qd))+" · "+esc(maskPhone(m.phone))+"</div></div>"
     +'<button class="btn" data-act="birthday-coupon" data-id="'+m.id+'">发生日券</button>'
     +'<button class="btn" data-act="member-sms-one" data-id="'+m.id+'">发短信</button></div>'}).join("")
   :'<p class="muted">'+esc(qd)+' 没有生日会员</p>')
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="birthday-coupon-all">发生日券</button>'
  +'<button class="btn" data-act="birthday-sms-all">群发短信</button></div></div>';
 h+='<div class="card" id="memberSms" style="border:1.5px solid var(--primary)">'
  +'<h3 style="font-size:19px">会员短信</h3>'
  +'<div class="mp-form" style="margin-top:0">'
  +'<label class="f"><span>短信模板</span><select id="sms-tpl">'
  +'<option value="活动通知">活动通知</option><option value="生日祝福">生日祝福</option>'
  +'<option value="储值提醒">储值提醒</option><option value="积分提醒">积分提醒</option>'
  +'<option value="自定义">自定义</option></select></label>'
  +'<label class="f"><span>发送对象</span><select id="sms-target">'
  +lvNames.map(function(t){return "<option>"+esc(t)+"</option>"}).join("")
  +'<option>本月生日会员</option></select></label>'
  +'<label class="f"><span>添加手机号</span><span style="display:flex;gap:6px">'
  +'<input id="sms-add-phone" inputmode="tel" placeholder="输入手机号，多个用空格分开" style="flex:1;min-width:0">'
  +'<button class="btn" data-act="sms-phone-add">添加</button></span></label>'
  +'<label class="f wide"><span>短信内容</span>'
  +'<textarea id="sms-text" rows="3">{姓名} {店名} 会员活动：双倍积分、充500送50</textarea></label>'
  +"</div>"
  +(_smsExtraPhones.length?'<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px"><span class="muted">已添加 '+_smsExtraPhones.length+' 个号码：</span>'
   +_smsExtraPhones.map(function(ph){return '<span class="badge b-res" style="font-size:14px;padding:6px 10px">'+esc(ph)
     +' <button class="btn" style="padding:0 6px;min-height:0" data-act="sms-phone-del" data-v="'+esc(ph)+'">✕</button></span>'}).join("")+"</div>":"")
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="member-sms-send">发送短信</button>'
  +'<span class="muted">已进入发送队列 '+S.smsQueue.length+' 条</span></div>'
  +smsRecordsHtml()
  +"</div></div>";
 return h;
}
/* ---------- 通用导入：会员/菜品/库存共用（CSV/TSV/Excel xlsx，字段对应+预览+重复处理） ---------- */
var IMP_DEFS={
 member:{title:"会员导入",tpl:["name","phone","level","balance","giftBalance","points","joinedAt","cardNo"],fields:[
  ["name","姓名",["姓名","name","会员姓名"]],
  ["phone","手机号",["手机号","电话","手机","phone","联系电话"]],
  ["level","等级",["等级","level","会员等级"]],
  ["balance","储值余额",["储值余额","余额","balance","储值"]],
  ["points","积分",["积分","points"]],
  ["totalSpent","累计消费",["累计消费","totalSpent","消费总额"]],
  ["birthday","生日",["生日","birthday","出生日期"]],
  ["cardNo","会员卡号",["会员卡号","卡号","cardNo"]],
  ["tags","标签",["标签","tags","会员标签"]],
  ["company","企业/家庭名称",["企业/家庭名称","企业名称","公司","company"]],
  ["cardType","卡类型",["卡类型","cardType"]],
  ["gender","性别",["性别","gender","sex"]],
  ["joinedAt","开卡时间",["开卡时间","开卡日期","joinedAt","入会日期","入会时间","注册日期","注册时间"]],
  ["source","来源渠道",["来源渠道","来源","source","渠道","开卡渠道"]],
  ["storeName","所属门店",["所属门店","门店","storeName","门店名称"]],
  ["giftBalance","赠送余额",["赠送余额","giftBalance","赠送金额"]],
  ["growth","成长值",["成长值","growth"]],
  ["cardStatus","卡状态",["卡状态","cardStatus","状态"]],
  ["levelExpireAt","会员到期日",["会员到期日","到期日","levelExpireAt","等级到期日","有效期至"]],
  ["note","备注",["备注","note","remark"]],
  ["address","地址",["地址","address","住址"]]],
  dup:[["skip","重复手机号：跳过（默认）"],
   ["update","重复手机号：更新姓名/等级/生日，不动余额积分"],
   ["overwrite","重复手机号：更新并覆盖余额/积分/累计消费"],
   ["add","重复手机号：余额/积分累加"]]},
 dish:{title:"菜品导入",fields:[
  ["name","菜名（必填）",["菜名","名称","name","菜品名"]],
  ["cat","分类",["分类","cat","类别","菜品分类"]],
  ["price","价格",["价格","price","售价"]],
  ["memberPrice","会员价",["会员价","memberPrice","member"]],
  ["specSmall","小份价",["小份价","小份","specSmall"]],
  ["specMid","中份价",["中份价","中份","specMid"]],
  ["specLarge","大份价",["大份价","大份","specLarge"]],
  ["taste","口味",["口味","taste"]],
  ["method","做法",["做法","method"]],
  ["status","状态",["状态","status","上下架"]],
  ["unit","单位",["单位","unit"]],
  ["cost","成本价",["成本价","cost","成本"]],
  ["station","档口",["档口","station"]],
  ["barcode","条码",["条码","barcode","PLU"]]],
  dup:[["skip","同名菜品：跳过（默认）"],
   ["update","同名菜品：更新已有菜品"],
   ["new","同名菜品：也新增一道"]]},
 stock:{title:"库存导入",fields:[
  ["name","原料（必填）",["原料","原料名称","原料名","名称","物料","物料名称","商品名称","name"]],
  ["cat","分类",["分类","cat","类别","三级分类"]],
  ["cat1","一级分类",["一级分类","cat1"]],
  ["cat2","二级分类",["二级分类","cat2"]],
  ["cat3","三级分类小类",["三级分类小类","小类","cat3"]],
  ["unit","单位",["单位","unit"]],
  ["warehouse","仓库",["仓库","warehouse"]],
  ["qty","数量",["数量","库存","qty","库存数量"]],
  ["cost","成本价",["成本价","cost","进价","单价"]],
  ["supplier","供应商",["供应商","supplier"]],
  ["expire","批次效期",["批次效期","效期","到期","到期日","expire","保质期至"]],
  ["warn","安全库存",["安全库存","预警线","warn","最低库存"]],
  ["location","库位",["库位","位置","location"]],
  ["barcode","条码",["条码","barcode"]],
  ["maxQty","库存上限",["库存上限","上限","maxQty"]],
  ["buyUnit","采购单位",["采购单位","buyUnit"]],
  ["buyRate","采购换算",["采购换算","换算","buyRate"]],
  ["shelfDays","保质期天数",["保质期天数","保质期","shelfDays"]]],
  dup:[["skip","已有原料：跳过（默认）"],
   ["reset","已有原料：更新资料，数量按文件重置（盘点式）"],
   ["add","已有原料：数量累加入库（新增批次）"]]},
 memberCoupon:{title:"会员优惠券导入",fields:[
  ["phone","手机号",["手机号","电话","手机","phone","联系电话"]],
  ["cardNo","会员卡号",["会员卡号","卡号","cardNo","会员卡","实体卡号"]],
  ["name","优惠券名称（必填）",["优惠券名称","券名","优惠券","name","券名称"]],
  ["type","类型",["类型","券类型","type"]],
  ["amount","面额或折扣",["面额或折扣","面额","折扣","金额","抵扣金额","amount"]],
  ["threshold","满多少可用",["满多少可用","使用门槛","门槛","满","threshold"]],
  ["expireAt","有效期至",["有效期至","有效期","到期日","过期日","expireAt"]],
  ["count","张数",["张数","数量","count","发几张"]]],
  dup:[["skip","重复导入：跳过（默认）"],
   ["issue","重复导入：照样发"]]},
 couponPhones:{title:"会员优惠券导入 · 手机号/卡号名单",fields:[
  ["phone","手机号",["手机号","电话","手机","phone","联系电话"]],
  ["cardNo","会员卡号",["会员卡号","卡号","cardNo","会员卡","实体卡号"]],
  ["count","张数",["张数","数量","count","发几张"]]],
  dup:[["skip","已有此券未用：跳过（默认）"],
   ["issue","已有此券未用：照样发"]]}};;
function csvCell(v){var t=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'}
function csvDownload(name,rows){
 /* 专用导出改真xlsx；导入模板保留CSV照格式填 */
 if(!/模板/.test(name)&&typeof impDownloadXlsx==="function"){
  var xr=rows.map(function(r){return r.map(function(v){
   if(typeof v==="string"&&/^-?\d+(\.\d+)?$/.test(v)
    &&!/^1\d{10}$/.test(v)&&v.length<12)return parseFloat(v);
   return v})});
  impDownloadXlsx(xr,String(name).replace(/\.csv$/i,".xlsx"),
   String(name).replace(/\.csv$/i,"").slice(0,31));return}
 download(name,"\ufeff"+rows.map(function(r){return r.map(csvCell).join(",")}).join("\n"),
  "text/csv;charset=utf-8")}
function impParseDelimited(text){
 text=String(text||"").replace(/^\ufeff/,"");
 var first=text.split(/\r?\n/)[0]||"";
 var delim=first.indexOf("\t")>=0?"\t":first.indexOf(";")>first.indexOf(",")?";":",";
 var rows=[],row=[],cell="",inQ=false;
 for(var i=0;i<text.length;i++){var ch=text[i];
  if(inQ){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++}else inQ=false}
   else cell+=ch}
  else if(ch==='"')inQ=true;
  else if(ch===delim){row.push(cell);cell=""}
  else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&text[i+1]==="\n")i++;
   row.push(cell);cell="";rows.push(row);row=[]}
  else cell+=ch}
 if(cell!==""||row.length){row.push(cell);rows.push(row)}
 return rows.filter(function(r){return r.some(function(c){return String(c).trim()!==""})})}
function impParseXlsx(buf){
 /* T691 解压上限: 条目数/单条解压/总解压/行数/列数/单格全封顶,
    zip 炸弹式 xlsx 明确拒绝不撑爆渲染进程; 多工作表全部读取并提示 */
 var XLSX_MAX_ENTRIES=200,XLSX_MAX_ENTRY=24*1024*1024,XLSX_MAX_TOTAL=32*1024*1024,
  XLSX_MAX_ROWS=50000,XLSX_MAX_COLS=200,XLSX_MAX_CELL=10000,XLSX_MAX_SHEETS=20;
 if(!buf||buf.byteLength>64*1024*1024)
  return Promise.reject(new Error("Excel 文件太大了，请拆分后再导入"));
 var dv=new DataView(buf),eocd=-1;
 for(var i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-66000);i--){
  if(dv.getUint32(i,true)===0x06054b50){eocd=i;break}}
 if(eocd<0)return Promise.reject(new Error("不是有效的 Excel 文件"));
 var count=dv.getUint16(eocd+10,true),cdOff=dv.getUint32(eocd+16,true);
 if(count>XLSX_MAX_ENTRIES)
  return Promise.reject(new Error("Excel 里文件太多，已拒绝导入"));
 var entries={},p=cdOff,totalUncomp=0;
 for(var n=0;n<count;n++){
  if(p+46>buf.byteLength||dv.getUint32(p,true)!==0x02014b50)break;
  var method=dv.getUint16(p+10,true),compSize=dv.getUint32(p+20,true),
   uncompSize=dv.getUint32(p+24,true);
  var nameLen=dv.getUint16(p+28,true),extraLen=dv.getUint16(p+30,true),
   commentLen=dv.getUint16(p+32,true),localOff=dv.getUint32(p+42,true);
  var name=new TextDecoder().decode(new Uint8Array(buf,p+46,nameLen));
  if(uncompSize>XLSX_MAX_ENTRY)
   return Promise.reject(new Error("Excel 内容太大了（单表超限），请拆分后再导入"));
  totalUncomp+=uncompSize;
  if(totalUncomp>XLSX_MAX_TOTAL)
   return Promise.reject(new Error("Excel 内容太大了（解压超限），请拆分后再导入"));
  entries[name]={method:method,compSize:compSize,uncompSize:uncompSize,localOff:localOff};
  p+=46+nameLen+extraLen+commentLen}
 function readEntry(name){
  var e=entries[name];if(!e)return Promise.resolve(null);
  var lp=e.localOff;
  if(lp+30>buf.byteLength)return Promise.reject(new Error("Excel 文件损坏"));
  var nl=dv.getUint16(lp+26,true),xl=dv.getUint16(lp+28,true);
  var start=lp+30+nl+xl;
  if(start+e.compSize>buf.byteLength)return Promise.reject(new Error("Excel 文件损坏"));
  var bytes=new Uint8Array(buf,start,e.compSize);
  if(e.method===0){
   if(bytes.byteLength>XLSX_MAX_ENTRY)
    return Promise.reject(new Error("Excel 内容太大了，请拆分后再导入"));
   return Promise.resolve(bytes.buffer.slice(
    bytes.byteOffset,bytes.byteOffset+bytes.byteLength))}
  if(e.method===8&&window.DecompressionStream){
   var stream=new Blob([bytes]).stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
   /* 流式读并封顶: 中央目录谎报大小也拦得住 */
   var reader=stream.getReader(),chunks=[],got=0;
   function pump(){return reader.read().then(function(x){
    if(x.done){
     var out=new Uint8Array(got),off=0;
     chunks.forEach(function(c){out.set(c,off);off+=c.byteLength});
     return out.buffer}
    got+=x.value.byteLength;
    if(got>XLSX_MAX_ENTRY){try{reader.cancel()}catch(err){}
     throw new Error("Excel 内容太大了（解压超限），请拆分后再导入")}
    chunks.push(x.value);return pump()})}
   return pump()}
  return Promise.reject(new Error("Excel 压缩格式不支持，请另存为 CSV 再导入"))}
 function xmlText(ab){return ab?new TextDecoder("utf-8").decode(ab):""}
 var sheetNames=Object.keys(entries).filter(function(k){
  return /^xl\/worksheets\/sheet\d+\.xml$/.test(k)})
  .sort(function(a,b){
   return (parseInt(a.match(/sheet(\d+)/)[1],10)||0)-
    (parseInt(b.match(/sheet(\d+)/)[1],10)||0)});
 if(!sheetNames.length)return Promise.reject(new Error("Excel 里没找到工作表"));
 if(sheetNames.length>XLSX_MAX_SHEETS)
  return Promise.reject(new Error("Excel 工作表太多了，请拆分后再导入"));
 return Promise.all([readEntry("xl/sharedStrings.xml")]
  .concat(sheetNames.map(readEntry)))
 .then(function(parts){
  var shared=[];
  if(parts[0]){var sdoc=new DOMParser().parseFromString(xmlText(parts[0]),"text/xml");
   Array.prototype.forEach.call(sdoc.getElementsByTagName("si"),function(si){
    if(shared.length>=200000)return;
    shared.push(Array.prototype.map.call(si.getElementsByTagName("t"),
     function(t){return t.textContent}).join("").slice(0,XLSX_MAX_CELL))})}
  var rows=[],truncatedCells=0;
  for(var si2=1;si2<parts.length;si2++){
   var doc=new DOMParser().parseFromString(xmlText(parts[si2]),"text/xml");
   var sheetRows=[];
   Array.prototype.forEach.call(doc.getElementsByTagName("row"),function(r){
    if(rows.length+sheetRows.length>=XLSX_MAX_ROWS)return;
    var row=[];
    Array.prototype.forEach.call(r.getElementsByTagName("c"),function(c){
     var ref=c.getAttribute("r")||"",col=0;
     var letters=(ref.match(/^[A-Z]+/)||[""])[0];
     for(var j=0;j<letters.length;j++)
      col=col*26+(letters.charCodeAt(j)-64);
     col=Math.max(0,col-1);
     if(col>=XLSX_MAX_COLS)return;
     var t=c.getAttribute("t"),vEl=c.getElementsByTagName("v")[0];
     var val="";
     if(t==="inlineStr"){var isEl=c.getElementsByTagName("is")[0];
      val=isEl?Array.prototype.map.call(isEl.getElementsByTagName("t"),
       function(x){return x.textContent}).join(""):""}
     else if(vEl){val=vEl.textContent;
      if(t==="s")val=shared[parseInt(val,10)]||""}
     if(val.length>XLSX_MAX_CELL){val=val.slice(0,XLSX_MAX_CELL);truncatedCells++}
     row[col]=val});
    for(var k=0;k<row.length;k++)if(row[k]==null)row[k]="";
    sheetRows.push(row)});
   sheetRows=sheetRows.filter(function(r){
    return r.some(function(c){return String(c).trim()!==""})});
   if(si2>1&&sheetRows.length&&rows.length&&
      sheetRows[0].join("\u0001")===rows[0].join("\u0001"))
    sheetRows=sheetRows.slice(1); /* 后续表同表头只读一次 */
   rows=rows.concat(sheetRows)}
  rows=rows.filter(function(r){
   return r.some(function(c){return String(c).trim()!==""})});
  rows.sheetCount=sheetNames.length;
  rows.sheetNames=sheetNames;
  rows.truncatedCells=truncatedCells;
  if(sheetNames.length>1)
   window._impSheetNotice="这个 Excel 有 "+sheetNames.length+" 个工作表，已全部读取";
  return rows})}
function impReadFile(file,kind){
 var name=file.name||"";
 if(/\.xls$/i.test(name)&&!/\.xlsx$/i.test(name)){
  toast("旧版 .xls 请在 Excel 里另存为 .xlsx 或 CSV 再导入");return}
 file.arrayBuffer().then(function(buf){
  if(/\.xlsx$/i.test(name))return impParseXlsx(buf);
  var text=new TextDecoder("utf-8").decode(buf);
  if(text.indexOf("\ufffd")>=0){
   try{text=new TextDecoder("gb18030").decode(buf)}catch(e){}}
  return impParseDelimited(text)})
 .then(function(rows){
  if(window._impSheetNotice){toast(window._impSheetNotice);window._impSheetNotice=""}
  if(!rows||rows.length<2){toast("导入文件没有数据行，先下载模板照格式填");return}
  var headers=rows[0].map(function(h){
   return String(h||"").trim().replace(/\*+$/,"").trim()});
  var dataRows=rows.slice(1).filter(function(r){
   return !/^提示[:：]/.test(String((r&&r[0])||"").trim())});
  window._imp={kind:kind,file:name,headers:headers,rows:dataRows,
   couponId:window._couponImpTplId||"",
   mapping:impAutoMap(kind,headers),dup:kind==="member"?memberImportTpl().dup:IMP_DEFS[kind].dup[0][0]};
  impModal()})
 .catch(function(err){toast("导入文件读取失败："+(err&&err.message?err.message:"格式不对"))})}
function impAutoMap(kind,headers){
 var map={};
 IMP_DEFS[kind].fields.forEach(function(f){
  var idx=-1;
  f[2].forEach(function(a){
   if(idx<0)idx=headers.findIndex(function(h){
    return h.toLowerCase()===a.toLowerCase()})});
  map[f[0]]=idx});
 return map}
function impVal(row,mapping,key){
 var idx=mapping[key];
 return idx==null||idx<0?"":String(row[idx]==null?"":row[idx]).trim()}
function impNum(v){var n=parseFloat(String(v||"").replace(/[¥,\s]/g,""));
 return isNaN(n)?null:n}
var COUPON_IMP_TYPES=["满减券","折扣券","菜品券","代金券","兑换券"];
function couponImpNormPhone(v){return String(v||"").replace(/[\s\-]/g,"")
 .replace(/^\+?86(?=1\d{10}$)/,"")}
function couponImpFindMember(d){
 var phone=couponImpNormPhone(d&&d.phone);
 var cardNo=String((d&&d.cardNo)||"").trim();
 if(!phone&&!cardNo)return{mem:null,error:"手机号和会员卡号至少填一项"};
 if(phone&&!/^1[3-9]\d{9}$/.test(phone))
  return{mem:null,error:"手机号不对（要 11 位手机号）；没有手机号可只填会员卡号"};
 var byPhone=phone?S.members.filter(function(m){return m.phone===phone})[0]:null;
 var byCards=cardNo?S.members.filter(function(m){
  return String(m.cardNo||"").trim()===cardNo}):[];
 if(cardNo&&byCards.length>1)
  return{mem:null,error:"卡号 "+cardNo+" 对应多个会员，不能确定发给谁"};
 var byCard=byCards[0]||null;
 if(phone&&cardNo){
  if(!byPhone&&!byCard)return{mem:null,error:"手机号和卡号都不是会员，跳过不发"};
  if(!byPhone)return{mem:null,error:"手机号不是会员，但卡号是会员，两项对不上，跳过不发"};
  if(!byCard)return{mem:null,error:"卡号不是会员，但手机号是会员，两项对不上，跳过不发"};
  if(byPhone.id!==byCard.id)
   return{mem:null,error:"手机号和卡号不是同一个会员，跳过不发"};
  return{mem:byCard,error:""}}
 if(cardNo)return byCard?{mem:byCard,error:""}
  :{mem:null,error:"卡号不是会员，跳过不发"};
 return byPhone?{mem:byPhone,error:""}
  :{mem:null,error:"手机号不是会员，跳过不发"}}
function couponImpParse(d){
 var type=(d.type||"").trim();
 if(type&&COUPON_IMP_TYPES.indexOf(type)<0){
  var hit=COUPON_IMP_TYPES.filter(function(t){
   return t.indexOf(type)>=0||type.indexOf(t.replace("券",""))>=0})[0];
  type=hit||type}
 var amt=impNum(d.amount),threshold=impNum(d.threshold);
 var expireAt=d.expireAt?impExcelDate(d.expireAt):"";
 var count=parseInt(d.count,10);if(isNaN(count)||count<1)count=1;
 if(count>100)count=100;
 var discountRate=0,amount=0;
 if(type==="折扣券"&&amt!=null){
  discountRate=amt>10&&amt<=100?Math.round(amt)/10:amt}
 else if(amt!=null)amount=amt;
 return{type:type,amount:amount,discountRate:discountRate,
  threshold:threshold==null?null:threshold,expireAt:expireAt,count:count,
  amtGiven:d.amount!=null&&String(d.amount).trim()!==""}}
function couponImpFindTpl(name,parsed){
 ensureMarketingCfg();
 var byName=S.coupons.filter(function(c){return c.name===name});
 if(!byName.length)return null;
 if(!parsed.amtGiven&&!parsed.type)return byName[0];
 var exact=byName.filter(function(c){
  return (!parsed.type||c.type===parsed.type)
   &&(!parsed.amtGiven||((c.amount||0)===parsed.amount
     &&(c.discountRate||0)===parsed.discountRate))
   &&(parsed.threshold==null||(c.threshold||0)===parsed.threshold)})[0];
 return exact||null}
function couponImpMakeTpl(name,parsed){
 var days=30;
 if(parsed.expireAt){
  days=Math.max(1,Math.round((new Date(parsed.expireAt)
   -new Date(localToday()))/86400000))}
 var tpl={id:uid("c"),name:name,type:parsed.type||"满减券",
  threshold:parsed.threshold==null?0:parsed.threshold,
  amount:parsed.amount,discountRate:parsed.discountRate,maxOff:0,
  dishId:"",dishName:"",cat:"",channels:"堂食,外卖,自提",
  timeFrom:"",timeTo:"",weekdays:"",perOrderLimit:1,delayDays:0,
  expireRemindDays:3,phoneLimit:9999,price:0,grabStart:"",
  grabDailyLimit:0,desc:"会员优惠券导入",stackable:true,
  refundReturn:true,transferable:false,stock:0,days:days,
  perLimit:9999,issued:0,used:0,scope:"全场",on:true};
 S.coupons.unshift(tpl);return tpl}
function couponImpIssue(m,tpl,count,expireAt){
 var issueTpl=Object.assign({},tpl);
 if(expireAt)issueTpl.days=Math.max(1,Math.round(
  (new Date(expireAt)-new Date(localToday()))/86400000));
 var gate=Object.assign({},tpl,{on:true,stock:999999,
  perLimit:999999,phoneLimit:999999});
 var done=0;
 for(var i=0;i<count;i++){
  if(!couponIssueLimited(gate,[m],"会员优惠券导入",issueTpl))break;
  if(expireAt&&m.coupons[0])m.coupons[0].expireAt=expireAt;
  done++}
 if(done){tpl.issued=(tpl.issued||0)+done;
  tpl.stock=Math.max(0,(tpl.stock||0)-done)}
 return done}
function couponImpTplRows(){
 return[["手机号","会员卡号","优惠券名称*","类型","面额或折扣","满多少可用","有效期至","张数"],
  ["提示：手机号和会员卡号二选一必填（没有手机号只填卡号也可以），卡号六位数字；优惠券名称必填；券发到对应会员账户；都填时必须对应同一会员；本行不用删，导入自动跳过"],
  ["13800001111","","满100减15回头券","满减券","15","100","","1"],
  ["","100001","9折券","折扣券","9","0","","2"],
  ["13700003333","","代金券50","代金券","50","0","2026-12-31","1"]]}
function couponPhonesTplRows(){
 return[["手机号","会员卡号","张数"],
  ["提示：手机号和会员卡号二选一必填（没有手机号只填卡号也可以），卡号六位数字；券发到对应会员账户；都填时必须对应同一会员；本行不用删，导入自动跳过"],
  ["13800001111","","1"],["","100001","2"]]}
function impIsExampleRow(kind,d){
 if(kind==="member")return (d.name==="王先生"&&d.phone==="13800001111"&&(d.cardNo==="100001"||d.cardNo==="100002"))
  ||(d.name==="李女士"&&d.phone==="13900002222"&&(d.cardNo==="100001"||d.cardNo==="100002"));
 if(kind==="dish")return (d.name==="招牌水煮鱼"&&d.cat==="招牌菜"&&String(d.price)==="88")
  ||(d.name==="清炒时蔬"&&d.cat==="素菜"&&String(d.price)==="18");
 if(kind==="stock")return (d.name==="鸭血"&&String(d.qty)==="10"&&d.supplier==="蔬菜配送中心")
  ||(d.name==="五花肉"&&String(d.qty)==="12"&&d.supplier==="鑫源肉类批发");
 if(kind==="memberCoupon")return (d.phone==="13800001111"&&d.name==="满100减15回头券")
  ||(d.phone==="13900002222"&&d.name==="9折券")
  ||(!d.phone&&String(d.cardNo||"").trim()==="100001"&&d.name==="9折券")
  ||(d.phone==="13700003333"&&d.name==="代金券50");
 if(kind==="couponPhones")return (d.phone==="13800001111"&&String(d.count)==="1")
  ||(d.phone==="13900002222"&&String(d.count)==="2")
  ||(!d.phone&&String(d.cardNo||"").trim()==="100001"&&String(d.count)==="2");
 return false}
function impAnalyze(){
 var imp=window._imp,kind=imp.kind,map=imp.mapping;
 var items=[],seen={},seenCard={},seenPhone={};
 var existing={},existingCard={};
 if(kind==="member")S.members.forEach(function(m){
  if(m.phone&&!existing[m.phone])existing[m.phone]=m;
  if(m.cardNo)existingCard[String(m.cardNo).trim()]=m});
 if(kind==="dish")S.dishes.forEach(function(d){existing[d.name]=d});
 if(kind==="stock"){ensureStockCfg();
  S.inventory.forEach(function(i){existing[i.name]=i})}
 imp.rows.forEach(function(row,i){
  var d={};
  IMP_DEFS[kind].fields.forEach(function(f){d[f[0]]=impVal(row,map,f[0])});
  var it={rowNo:i+2,data:d,status:"new",reason:""};
  if(impIsExampleRow(kind,d)){it.status="invalid";
   it.reason="模板示例行，不导入（改成自己的数据再导入）"}
  else if(kind==="member"){
   d.phone=d.phone.replace(/[\s\-]/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
   d.cardNo=String(d.cardNo||"").trim();
   var reqMiss=IMP_DEFS.member.fields.filter(function(f){
     return f[0]!=="phone"&&f[0]!=="cardNo"
      &&memberImportTpl().required[f[0]]&&memberImportTpl().on[f[0]]
      &&!String(d[f[0]]||"").trim()}).map(function(f){return f[1]});
   if(!d.phone&&!d.cardNo){it.status="invalid";
    it.reason="手机号和会员卡号至少填一项（红色标注），两项都空不能导入"}
   else if(reqMiss.length){it.status="invalid";
    it.reason="必填未填："+reqMiss.join("、")}
   else if(d.phone&&!/^1[3-9]\d{9}$/.test(d.phone)){it.status="invalid";
    it.reason="手机号不对（要 11 位手机号）"}
   else if(d.cardNo&&seenCard[d.cardNo]){it.status="dup";
    it.reason="文件内重复卡号 "+d.cardNo}
   else if(d.cardNo&&existingCard[d.cardNo]){it.status="dup";
    it.reason="卡号 "+d.cardNo+" 已是会员（"+existingCard[d.cardNo].name+"）"}
   else if(!d.cardNo&&seenPhone[d.phone]){it.status="dup";
    it.reason="文件内重复手机号（没卡号分不清，给他加个卡号就能分开导入）"}
   else if(!d.cardNo&&existing[d.phone]){it.status="dup";
    it.reason="已是会员（同手机号没填卡号；填不同卡号可作为另一个会员导入）"}
   else if(d.cardNo&&d.phone&&(seenPhone[d.phone]||existing[d.phone])){
    it.reason="同手机号不同卡号 "+d.cardNo+"，按两个会员导入，余额积分各记各的"}
   else if(d.cardNo&&!d.phone){
    it.reason="只填卡号，按实体卡会员导入（无手机号）"}
   if(d.cardNo)seenCard[d.cardNo]=1;
   if(d.phone)seenPhone[d.phone]=1}
  else if(kind==="dish"){
   if(!d.name){it.status="invalid";it.reason="没填菜名"}
   else if(d.price!==""&&validPrice(impNum(d.price))==null){
    it.status="invalid";it.reason="价格不对（0–999999.99）"}
   else if(seen[d.name]){it.status="dup";it.reason="文件内同名菜品"}
   else if(existing[d.name]){it.status="dup";it.reason="已有同名菜品"}
   seen[d.name]=1}
  else if(kind==="memberCoupon"||kind==="couponPhones"){
   ensureMemberCfg();ensureMarketingCfg();
   d.phone=couponImpNormPhone(d.phone);
   d.cardNo=String(d.cardNo||"").trim();
   var found=couponImpFindMember(d),mem=found.mem;
   var cnt=parseInt(d.count,10);
   if(found.error){it.status="invalid";it.reason=found.error}
   else if(kind==="memberCoupon"&&!String(d.name||"").trim()){
    it.status="invalid";it.reason="没填优惠券名称"}
   else if(d.count!=null&&String(d.count).trim()!==""
    &&(isNaN(cnt)||cnt<1||cnt>100)){it.status="invalid";
    it.reason="张数不对（1-100）"}
   else if(kind==="couponPhones"){
    var tpl0=S.coupons.filter(function(c){
     return c.id===imp.couponId})[0];
    if(!tpl0){it.status="invalid";it.reason="先选已有优惠券"}
    else if(!tpl0.on){it.status="invalid";
     it.reason="这张券已关闭，先启用再发"}
    else if(seen[mem.id]){it.status="dup";
     it.reason="文件内重复会员（同一手机号/卡号）"}
    else if((mem.coupons||[]).some(function(c){
      return !c.used&&c.tplId===tpl0.id})){it.status="dup";
     it.reason="已有此券未用，重复导入"}
    seen[mem.id]=1}
   else{
    var parsed=couponImpParse(d);
    var existTpl=couponImpFindTpl(String(d.name).trim(),parsed);
    if(parsed.type&&COUPON_IMP_TYPES.indexOf(parsed.type)<0){
     it.status="invalid";
     it.reason="类型不对（满减券/折扣券/菜品券/代金券/兑换券）"}
    else if(parsed.expireAt&&!/^\d{4}-\d{2}-\d{2}$/.test(parsed.expireAt)){
     it.status="invalid";it.reason="有效期至格式不对（年-月-日）"}
    else if(parsed.expireAt&&parsed.expireAt<localToday()){
     it.status="invalid";it.reason="有效期至已过期"}
    else if(!existTpl&&!parsed.amtGiven){it.status="invalid";
     it.reason="无同名已有券，面额或折扣要填"}
    else if(!existTpl&&parsed.type==="折扣券"
     &&!(parsed.discountRate>0&&parsed.discountRate<10)){
     it.status="invalid";it.reason="折扣不对（填 9 表示 9 折）"}
    else if(!existTpl&&parsed.type!=="折扣券"&&!(parsed.amount>0)){
     it.status="invalid";it.reason="面额不对（要大于 0）"}
    else{
     var key=mem.id+"|"+String(d.name).trim()+"|"+parsed.type
      +"|"+parsed.amount+"|"+parsed.discountRate+"|"+parsed.expireAt;
     var effName=String(d.name).trim();
     var hasSame=(mem.coupons||[]).some(function(c){
      return !c.used&&c.name===effName
       &&(!parsed.amtGiven||((c.amount||0)===parsed.amount
         &&(c.discountRate||0)===parsed.discountRate))});
     if(seen[key]){it.status="dup";it.reason="文件内重复行"}
     else if(hasSame){it.status="dup";
      it.reason="已有同名未用券，重复导入"}
     seen[key]=1}}}
  else{
   if(!d.name){it.status="invalid";it.reason="没填原料名"}
   else if(d.qty!==""&&(impNum(d.qty)==null||impNum(d.qty)<0)){
    it.status="invalid";it.reason="数量不对"}
   else if(d.cost!==""&&d.cost!=null&&(impNum(d.cost)==null||impNum(d.cost)<0)){
    it.status="invalid";it.reason="成本价不对"}
   else if(d.warn!==""&&d.warn!=null&&(impNum(d.warn)==null||impNum(d.warn)<0)){
    it.status="invalid";it.reason="安全库存不对"}
   else if(d.expire&&!/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(String(d.expire).trim())
    &&impNum(d.expire)==null){
    it.status="invalid";it.reason="批次效期格式不对（年-月-日）"}
   else if(existing[d.name]&&d.unit&&existing[d.name].unit
    &&d.unit!==existing[d.name].unit){
    it.status="invalid";
    it.reason="单位和已有原料不一致（已有 "+existing[d.name].unit
     +"，文件 "+d.unit+"），改成一致再导入"}
   else if(existing[d.name]){it.status="dup";it.reason="已有原料（同名多行按多批次）"}}
  items.push(it)});
 var counts={total:items.length,newN:0,dupN:0,invalidN:0};
 items.forEach(function(it){
  if(it.status==="new")counts.newN++;
  else if(it.status==="dup")counts.dupN++;
  else counts.invalidN++});
 return{items:items,counts:counts}}
function impModal(){
 var imp=window._imp,def=IMP_DEFS[imp.kind],an=impAnalyze();
 var reqKeys=imp.kind==="member"?memberImportTpl().required
  :imp.kind==="memberCoupon"?{phone:1,cardNo:1,name:1}
  :imp.kind==="couponPhones"?{phone:1,cardNo:1}
  :imp.kind==="stock"?{name:1}
  :imp.kind==="dish"?{name:1}:{};
 var mapHtml=def.fields.map(function(f){
  var rq=reqKeys[f[0]];
  return '<label class="f" style="margin:0"><span'
   +(rq?' style="color:#d92d20;font-weight:700"':"")+'>'
   +f[1].replace("（必填）","")
   +(rq?(((imp.kind==="member"||imp.kind==="memberCoupon"
      ||imp.kind==="couponPhones")&&(f[0]==="phone"||f[0]==="cardNo"))
     ?" *二选一必填":" *必填"):"")+'</span>'
   +'<select class="imp-map" data-f="'+f[0]+'" aria-label="字段对应 '+f[1]+'">'
   +'<option value="-1"'+(imp.mapping[f[0]]<0?" selected":"")+'>不导入</option>'
   +imp.headers.map(function(h,i){
     return '<option value="'+i+'"'+(imp.mapping[f[0]]===i?" selected":"")
      +">"+esc(h||("第"+(i+1)+"列"))+"</option>"}).join("")
   +'</select></label>'}).join("");
 var preview=an.items.slice(0,10).map(function(it){
  return "<tr><td>"+it.rowNo+"</td>"
   +def.fields.map(function(f){
     return "<td>"+esc(it.data[f[0]]||"")+"</td>"}).join("")
   +"<td>"+(it.status==="new"?'<span class="badge b-free">'
     +((imp.kind==="memberCoupon"||imp.kind==="couponPhones")?"可发":"新增")+'</span>'      :it.status==="dup"?'<span class="badge b-res">重复</span>'
     :'<span class="badge" style="background:#fee4e2;color:#b42318">无效</span>')
   +(it.reason?'<div class="muted">'+esc(it.reason)+"</div>":"")+"</td></tr>"}).join("");
 showModal("<h2>"+def.title+" · 预览</h2>"
  +'<p class="muted">文件：'+esc(imp.file)+" · 共 "+an.counts.total
  +" 行 · 新增 "+an.counts.newN+" · 重复 "+an.counts.dupN
  +" · 无效 "+an.counts.invalidN+"（无效行不导入）</p>"
  +'<b>字段对应</b><div class="cols" style="margin:10px 0">'+mapHtml+"</div>"
  +'<div class="row"><label>重复处理 <select id="imp-dup" aria-label="重复处理">'
  +def.dup.map(function(o){
    return '<option value="'+o[0]+'"'+(imp.dup===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label><button class="btn" data-act="imp-refresh">按对应刷新预览</button></div>'
  +'<div style="overflow-x:auto;margin-top:14px"><table><tr><th>行</th>'
  +def.fields.map(function(f){return "<th>"+f[1]+"</th>"}).join("")
  +"<th>状态</th></tr>"+preview+"</table></div>"
  +(an.items.length>10?'<p class="muted">只预览前 10 行，确认后全部导入。</p>':"")
  +(function(){var errs=an.items.filter(function(it){return it.status==="invalid"});
    return errs.length?'<h3 style="margin-top:14px">错误行（'+errs.length+' 行，不导入）</h3>'
     +errs.slice(0,30).map(function(it){
       return '<p class="muted">第 '+it.rowNo+" 行："+esc(it.reason)+"</p>"}).join("")
     +(errs.length>30?'<p class="muted">错误行太多，只显示前 30 行。</p>':""):""})()
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="imp-confirm">确认导入</button></div>',true)}
function impReadModalState(){
 var imp=window._imp;if(!imp)return;
 $$(".imp-map").forEach(function(sel){
  imp.mapping[sel.getAttribute("data-f")]=parseInt(sel.value,10)});
 var dup=document.getElementById("imp-dup");
 if(dup)imp.dup=dup.value}
function impExcelDate(v){
 v=String(v||"").trim();
 if(/^\d{5}(\.\d+)?$/.test(v)){
  var sn=Math.floor(parseFloat(v));
  if(sn<20000||sn>80000)return "";
  var d=new Date(Date.UTC(1899,11,30)+sn*86400000);
  return fmtLocalDate(d)}
 var m=v.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T]\d{1,2}:\d{2}(?::\d{2})?)?$/);
 if(m){var yy=+m[1],mm=+m[2],dd=+m[3];
  var chk=new Date(Date.UTC(yy,mm-1,dd));
  if(chk.getUTCFullYear()!==yy||chk.getUTCMonth()!==mm-1||chk.getUTCDate()!==dd)
   return "";
  return m[1]+"-"+("0"+m[2]).slice(-2)+"-"+("0"+m[3]).slice(-2)}
 return v}
function impApply(){
 var imp=window._imp,an=impAnalyze(),dup=imp.dup;
 var res={added:0,updated:0,skipped:0,failed:0,reasons:[]};
 function fail(it,why){res.failed++;
  if(res.reasons.length<20)res.reasons.push("第"+it.rowNo+"行："+why)}
 if(imp.kind==="member"){
  ensureMemberCfg();
  an.items.forEach(function(it){
   if(it.status==="invalid"){fail(it,it.reason);return}
   var d=it.data;
   var ex=d.cardNo
    ?S.members.filter(function(m){
      return String(m.cardNo||"").trim()===d.cardNo})[0]
    :d.phone?S.members.filter(function(m){return m.phone===d.phone})[0]
    :null;
   var lv=S.memberLevels.some(function(l){return l.name===d.level})
    ?d.level:memberLevelsSorted()[0].name;
   var bal=Math.max(0,impNum(d.balance)||0),
    pts=Math.max(0,parseInt(d.points,10)||0),
    spent=Math.max(0,impNum(d.totalSpent)||0),
    bday=impExcelDate(d.birthday||""),
    giftBal=Math.min(bal,Math.max(0,impNum(d.giftBalance)||0)),
    growthV=Math.max(0,parseInt(d.growth,10)||0),
    joined=impExcelDate(d.joinedAt||""),
    expireD=impExcelDate(d.levelExpireAt||""),
    storeHit=(S.storeAccounts||[]).filter(function(x){
     return x.id===d.storeName||x.storeName===d.storeName
      ||x.name===d.storeName})[0],
    impStoreId=storeHit?storeHit.id:(S.currentStoreId||""),
    impStatus=["正常","挂失","冻结","注销"].indexOf(d.cardStatus)>=0
     ?d.cardStatus:"";
   if(ex){
    if(dup==="skip"){res.skipped++;return}
    if(d.phone&&d.phone!==ex.phone)ex.phone=d.phone;
    if(d.name)ex.name=d.name;
    if(d.tags)ex.tags=d.tags.split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
    if(d.company)ex.company=d.company;
    if(d.cardType)ex.cardType=d.cardType;
    if(d.level)ex.level=lv;
    if(bday)ex.birthday=bday;
    if(d.cardNo&&d.cardNo!==ex.cardNo
     &&!S.members.some(function(m){return m.cardNo===d.cardNo}))
     ex.cardNo=d.cardNo;
    if(d.gender)ex.gender=d.gender;
    if(joined)ex.joinedAt=joined;
    if(d.source)ex.source=d.source;
    if(d.storeName)ex.storeId=impStoreId;
    if(impStatus)ex.cardStatus=impStatus;
    if(expireD)ex.levelExpireAt=expireD;
    if(d.note)ex.note=d.note;
    if(d.address)ex.address=d.address;
    if(d.giftBalance!==""&&dup!=="add")
     ex.giftBalance=Math.min(ex.balance,giftBal);
    if(d.growth!==""&&dup!=="add")ex.growth=growthV;
    if(dup==="overwrite"){
     var db=Math.round((bal-ex.balance)*100)/100,dp=pts-ex.points;
     ex.balance=bal;ex.points=pts;ex.totalSpent=spent;
     ex.giftBalance=Math.min(bal,ex.giftBalance||0);
     memberLedger(ex,"导入覆盖",db,dp,"导入覆盖余额积分")}
    else if(dup==="add"){
     ex.balance=Math.round((ex.balance+bal)*100)/100;
     ex.giftBalance=Math.min(ex.balance,(ex.giftBalance||0)+giftBal);
     ex.growth=(ex.growth||0)+growthV;
     ex.points+=pts;ex.totalSpent=(ex.totalSpent||0)+spent;
     memberLedger(ex,"导入累加",bal,pts,"导入累加余额积分")}
    else memberLedger(ex,"导入更新",0,0,"导入更新资料");
    res.updated++;return}
   var nm={id:uid("m"),name:d.name||("顾客"+(d.phone?d.phone.slice(-4):String(d.cardNo).slice(-4))),
    phone:d.phone,level:lv,balance:bal,points:pts,totalSpent:spent,
    cardNo:d.cardNo&&!S.members.some(function(m){return m.cardNo===d.cardNo})
     ?d.cardNo:newCardNo(),
    cardStatus:impStatus||"正常",birthday:bday,
    source:d.source||"导入",joinedAt:joined||today(),
    storeId:impStoreId,coupon:null,coupons:[],
    gender:d.gender||"",giftBalance:giftBal,growth:growthV,
    levelExpireAt:expireD,note:d.note||"",address:d.address||"",
    tags:(d.tags||"").split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean),
    company:d.company||"",cardType:d.cardType||"个人卡",cards:[],
    familyPhones:[],blacklist:false};
   S.members.unshift(nm);
   memberLedger(nm,"导入开卡",bal,pts,"文件导入");
   res.added++});
  log("会员导入","新增"+res.added+" 更新"+res.updated
   +" 跳过"+res.skipped+" 失败"+res.failed)}
 else if(imp.kind==="memberCoupon"||imp.kind==="couponPhones"){
  ensureMemberCfg();ensureMarketingCfg();
  an.items.forEach(function(it){
   if(it.status==="invalid"){fail(it,it.reason);return}
   if(it.status==="dup"&&dup!=="issue"){res.skipped++;return}
   var d=it.data;
   d.phone=couponImpNormPhone(d.phone);
   d.cardNo=String(d.cardNo||"").trim();
   var found2=couponImpFindMember(d),mem=found2.mem;
   if(!mem){fail(it,found2.error||"找不到会员，跳过不发");return}
   var count=Math.min(100,Math.max(1,parseInt(d.count,10)||1));
   if(imp.kind==="couponPhones"){
    var tpl=S.coupons.filter(function(c){return c.id===imp.couponId})[0];
    if(!tpl||!tpl.on){fail(it,"优惠券不存在或已关闭");return}
    var can=Math.min(count,tpl.stock||0);
    if(can<1){fail(it,"库存不足（剩 "+(tpl.stock||0)+" 张）");return}
    var got=couponImpIssue(mem,tpl,can,"");
    res.added+=got;
    if(got<count)fail(it,"库存只够发 "+got+" 张，少发 "+(count-got)+" 张");
    return}
   var parsed=couponImpParse(d);
   var name=String(d.name).trim();
   var tpl2=couponImpFindTpl(name,parsed)||couponImpMakeTpl(name,parsed);
   if(!tpl2.on){fail(it,"同名券已关闭，先启用再发");return}
   tpl2.stock=(tpl2.stock||0)+count;
   res.added+=couponImpIssue(mem,tpl2,count,parsed.expireAt)});
  log("会员优惠券导入","发券"+res.added+" 跳过"+res.skipped
   +" 失败"+res.failed)}
 else if(imp.kind==="dish"){
  an.items.forEach(function(it){
   if(it.status==="invalid"){fail(it,it.reason);return}
   var d=it.data;
   var ex=S.dishes.filter(function(x){return x.name===d.name})[0];
   if(ex&&dup==="skip"){res.skipped++;return}
   var cat=d.cat||S.cats[0]||"热菜";
   if(S.cats.indexOf(cat)<0)S.cats.push(cat);
   var price=impNum(d.price),mp=impNum(d.memberPrice);
   var soldout=/沽清|下架|停售|售罄/.test(d.status||"");
   var vals={cat:cat,taste:d.taste||"",method:d.method||"",
    unit:d.unit||"份",station:d.station||"",barcode:d.barcode||"",
    specSmall:impNum(d.specSmall)||0,specMid:impNum(d.specMid)||0,
    specLarge:impNum(d.specLarge)||0,cost:impNum(d.cost)||0};
   if(ex&&dup==="update"){
    Object.keys(vals).forEach(function(k){if(vals[k]!==""&&vals[k]!==0)ex[k]=vals[k]});
    if(price!=null)ex.price=price;
    if(mp!=null)ex.member=mp;
    if(d.status)ex.soldout=soldout;
    res.updated++;return}
   S.dishes.push(Object.assign({id:uid("d"),name:d.name,
    price:price==null?0:price,member:mp==null?(price==null?0:price):mp,
    soldout:soldout},vals));
   res.added++});
  log("菜品导入","新增"+res.added+" 更新"+res.updated
   +" 跳过"+res.skipped+" 失败"+res.failed)}
 else{
  ensureStockCfg();
  var grouped={};
  an.items.forEach(function(it){
   if(it.status==="invalid"){fail(it,it.reason);return}
   (grouped[it.data.name]=grouped[it.data.name]||[]).push(it)});
  Object.keys(grouped).forEach(function(name){
   var rows=grouped[name],first=rows[0].data;
   var ex=invByName(name);
   if(ex&&dup==="skip"){res.skipped+=rows.length;return}
   if(first.supplier&&!S.suppliers.some(function(s){
     return s.name===first.supplier}))
    S.suppliers.push({id:uid("sup"),name:first.supplier,contact:"",
     phone:"",cats:first.cat||"",terms:""});
   if(first.warehouse&&S.warehouses.indexOf(first.warehouse)<0)
    S.warehouses.push(first.warehouse);
   var catParts=String(first.cat||"").split(/[/／>＞]/)
    .map(function(x){return x.trim()}).filter(Boolean);
   var impCat1=first.cat1||(catParts.length>1?catParts[0]:"");
   var impCat2=first.cat2||(catParts.length>1?catParts[1]
    :catParts[0]||"");
   var impCat3=first.cat3||(catParts.length>2?catParts[2]:"");
   if(!ex){
    ex={id:uid("s"),name:name,cat:impCat2||"其他",qty:0,
     cat1:impCat1||"",cat2:impCat2||"",cat3:impCat3||"",
     unit:first.unit||"斤",warn:impNum(first.warn)||0,
     cost:impNum(first.cost)||0,supplier:first.supplier||"",
     expire:"",location:first.location||"",
     warehouse:first.warehouse||"后厨仓",barcode:first.barcode||"",
     maxQty:impNum(first.maxQty)||0,buyUnit:first.buyUnit||"",
     buyRate:impNum(first.buyRate)||1,
     shelfDays:impNum(first.shelfDays)||0,
     loss:0,batches:[]};
    if(!ex.cat1){ex.cat1="";ex.cat2="";ex.cat3=""}
    S.inventory.push(ex);invCatMigrate(ex);
    if(impCat1){ex.cat1=impCat1;ex.cat2=impCat2||ex.cat2;
     ex.cat3=impCat3||ex.cat3;ex.cat=ex.cat2;
     stockCatAdd(ex.cat1,ex.cat2,ex.cat3)}
    res.added++}
   else{
    if(impCat1){ex.cat1=impCat1;ex.cat2=impCat2||ex.cat2;
     ex.cat3=impCat3||ex.cat3;ex.cat=ex.cat2;
     stockCatAdd(ex.cat1,ex.cat2,ex.cat3)}
    else if(impCat2){ex.cat=impCat2;ex.cat1="";ex.cat2="";
     invCatMigrate(ex)}
    if(first.unit)ex.unit=first.unit;
    if(first.warehouse)ex.warehouse=first.warehouse;
    if(first.supplier)ex.supplier=first.supplier;
    if(first.location)ex.location=first.location;
    if(first.barcode)ex.barcode=first.barcode;
    if(first.warn!=="")ex.warn=impNum(first.warn)||0;
    if(first.maxQty!==""&&first.maxQty!=null)
     ex.maxQty=impNum(first.maxQty)||0;
    if(first.buyUnit)ex.buyUnit=first.buyUnit;
    if(first.buyRate!==""&&first.buyRate!=null)
     ex.buyRate=impNum(first.buyRate)||1;
    if(first.shelfDays!==""&&first.shelfDays!=null)
     ex.shelfDays=impNum(first.shelfDays)||0;
    res.updated++}
   if(dup==="reset")ex.batches=[];
   var totalQty=0;
   rows.forEach(function(it){
    var q=impNum(it.data.qty)||0;
    if(q>0){invAdd(ex,q,impNum(it.data.cost)||0,
      impExcelDate(it.data.expire||""),
      it.data.warehouse||ex.warehouse);totalQty+=q}});
   stockLedgerAdd(dup==="reset"?"导入更新":"入库",ex,
    Math.round(totalQty*100)/100,"文件导入（"+rows.length+" 行）")});
  log("库存导入","新增原料"+res.added+" 更新"+res.updated
   +" 跳过"+res.skipped+" 失败"+res.failed)}
 save();render();
 showModal("<h2>"+IMP_DEFS[imp.kind].title+"结果</h2>"
  +'<p style="line-height:2">'
  +((imp.kind==="memberCoupon"||imp.kind==="couponPhones")?"发券":"新增")
  +' <b>'+res.added+"</b> · 更新 <b>"+res.updated
  +"</b> · 跳过 <b>"+res.skipped+"</b> · 失败 <b>"+res.failed+"</b></p>"
  +(res.reasons.length?'<p class="muted">失败原因：<br>'
    +res.reasons.map(esc).join("<br>")+"</p>":"")
  +'<div class="foot"><button class="btn pri big" data-act="close">完成</button></div>');
 window._imp=null}
/* 会员导入模板设置：字段勾选顺序、必填、示例行、重复处理、Excel/CSV 下载 */
function memberImportTpl(){
 if(!S.memberImportTpl)S.memberImportTpl={order:null,on:{},required:{},
  example:true,dup:"skip"};
 var t=S.memberImportTpl,keys=IMP_DEFS.member.fields.map(function(f){return f[0]});
 var tplKeys=IMP_DEFS.member.tpl||keys;
 if(t.v!==4){t.v=4;t.order=tplKeys.concat(keys.filter(function(k){
   return tplKeys.indexOf(k)<0}));
  keys.forEach(function(k){t.on[k]=tplKeys.indexOf(k)>=0})}
 if(!Array.isArray(t.order))t.order=tplKeys.slice();
 keys.forEach(function(k){
  if(t.order.indexOf(k)<0)t.order.push(k);
  if(t.on[k]==null)t.on[k]=tplKeys.indexOf(k)>=0;
  if(t.required[k]==null)t.required[k]=(k==="phone"||k==="cardNo")});
 t.required.phone=true;t.on.phone=true;
 t.required.cardNo=true;t.on.cardNo=true;
 return t}
function memberImportFields(){
 var t=memberImportTpl();
 return t.order.filter(function(k){return t.on[k]}).map(function(k){
  return IMP_DEFS.member.fields.filter(function(f){return f[0]===k})[0]})
  .filter(Boolean)}
var IMP_EXAMPLE={name:"王先生",phone:"13800001111",level:"银卡",balance:"200",
 points:"300",totalSpent:"1500",birthday:"1990-05-20",cardNo:"100001",
 tags:"常客",company:"",cardType:"个人卡",gender:"男",joinedAt:"2026-01-01 10:30",
 source:"扫码办会员",storeName:"",giftBalance:"20",growth:"500",
 cardStatus:"正常",levelExpireAt:"2027-01-01",note:"",address:""};
function memberImportTplHtml(){
 var t=memberImportTpl();
 var h='<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)">'
  +'<b>导入模板设置</b>'
  +'<p class="muted">勾选要导入的字段、调顺序、设必填，下载的模板按这个生成；'
  +'手机号和会员卡号至少填一项（红色标注）；卡号六位数字，不填自动生成（100001起）；同号多个会员填不同卡号区分；'
  +'两项都空的行标为错误行不导入。</p>'
  +'<div style="overflow-x:auto"><table><tr><th>顺序</th><th>字段</th><th>导入</th>'
  +"<th>必填</th><th>示例</th></tr>"
  +t.order.map(function(k,i){
    var f=IMP_DEFS.member.fields.filter(function(x){return x[0]===k})[0];
    if(!f)return "";
    return "<tr><td>"+(i+1)+"</td><td><b"
     +(t.required[k]?' style="color:#d92d20"':"")+">"
     +esc(f[1].replace("（必填）",""))+(t.required[k]?" *":"")+"</b></td>"
     +'<td><label class="switch"><input type="checkbox" data-imp-on="'+k+'"'
     +(t.on[k]?" checked":"")+((k==="phone"||k==="cardNo")?" disabled":"")+"> 导入</label></td>"
     +'<td><label class="switch"><input type="checkbox" data-imp-req="'+k+'"'
     +(t.required[k]?" checked":"")+((k==="phone"||k==="cardNo")?" disabled":"")
     +"> "+((k==="phone"||k==="cardNo")?"二选一必填":"必填")+"</label></td>"
     +"<td>"+esc(IMP_EXAMPLE[k]||"")+"</td>"
     +'<td><button class="mini imp-move" data-act="imp-tpl-up" data-id="'+k+'" aria-label="上移">↑</button>'
     +'<button class="mini imp-move" data-act="imp-tpl-down" data-id="'+k+'" aria-label="下移">↓</button></td></tr>'}).join("")
  +"</table></div>"
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="imp-tpl-example"'
  +(t.example?" checked":"")+"> 模板带示例行</label>"
  +'<label>重复手机号默认处理 <select id="imp-tpl-dup" aria-label="重复手机号默认处理">'
  +IMP_DEFS.member.dup.map(function(o){
    return '<option value="'+o[0]+'"'+(t.dup===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +"</select></label>"
  +'<button class="btn pri" data-act="imp-tpl-save">保存模板设置</button>'
  +'<button class="btn" data-act="member-import-template">下载模板 CSV</button>'
  +'<button class="btn teal" data-act="member-import-template-xlsx">下载模板 Excel</button>'
  +"</div></div>";
 return h}
function impTplRead(){
 var t=memberImportTpl();
 $$("[data-imp-on]").forEach(function(e){
  t.on[e.getAttribute("data-imp-on")]=e.checked});
 $$("[data-imp-req]").forEach(function(e){
  t.required[e.getAttribute("data-imp-req")]=e.checked});
 var ex=document.getElementById("imp-tpl-example");
 if(ex)t.example=ex.checked;
 var dup=document.getElementById("imp-tpl-dup");
 if(dup)t.dup=dup.value;
 t.on.phone=true;t.required.phone=true;
 t.on.cardNo=true;t.required.cardNo=true;
 return t}
function impTplRows(){
 var t=impTplRead(),fields=memberImportFields();
 var rows=[fields.map(function(f){
   return f[1].replace("（必填）","")+(t.required[f[0]]?"*":"")}),
  ["提示：手机号和会员卡号至少填一项（红色标注）；卡号六位数字，不填自动生成（100001起）；同号多个会员填不同卡号区分；一个卡号只对应一个会员卡；余额积分按行记；本行不用删，导入自动跳过"]];
 if(t.example){
  rows.push(fields.map(function(f){return IMP_EXAMPLE[f[0]]||""}));
  var ex2=Object.assign({},IMP_EXAMPLE,{name:"李女士",phone:"13900002222",cardNo:"100002",
   level:"普通",balance:"0",points:"100",totalSpent:"0",birthday:"1995-08-08",
   tags:"新客"});
  rows.push(fields.map(function(f){return ex2[f[0]]||""}))}
 return rows}
function impCsvCell(v){
 v=String(v==null?"":v);
 return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
/* 真 xlsx：store 方式 zip + inlineStr 工作表 */
function impCrc32(bytes){
 var table=impCrc32._t;
 if(!table){table=[];
  for(var n=0;n<256;n++){var c=n;
   for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;
   table[n]=c>>>0}
  impCrc32._t=table}
 var crc=0xFFFFFFFF;
 for(var i=0;i<bytes.length;i++)
  crc=table[(crc^bytes[i])&0xFF]^(crc>>>8);
 return (crc^0xFFFFFFFF)>>>0}
function impZipStore(files){
 var enc=new TextEncoder(),chunks=[],central=[],offset=0;
 function u16(v){return[v&255,(v>>>8)&255]}
 function u32(v){return[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255]}
 files.forEach(function(f){
  var name=enc.encode(f.name),data=enc.encode(f.text),crc=impCrc32(data);
  var local=[].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0),
   u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0));
  chunks.push(new Uint8Array(local),name,data);
  var cen=[].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),
   u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),
   u16(0),u16(0),u16(0),u32(0),u32(offset));
  central.push(new Uint8Array(cen),name);
  offset+=local.length+name.length+data.length});
 var cenSize=central.reduce(function(s,c){return s+c.length},0);
 var end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),
  u16(files.length),u16(files.length),u32(cenSize),u32(offset),u16(0)));
 return new Blob(chunks.concat(central,[end]),
  {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
function impXmlEsc(v){
 return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;")
  .replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function impDownloadXlsxFromCsv(csv,filename){
 var rows=[],row=[],cur="",q=false;
 csv=String(csv||"").replace(/^\ufeff/,"");
 for(var i=0;i<csv.length;i++){var ch=csv[i];
  if(q){if(ch==='"'){if(csv[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
  else if(ch==='"')q=true;
  else if(ch===","){row.push(cur);cur=""}
  else if(ch==="\n"){row.push(cur);rows.push(row);row=[];cur=""}
  else if(ch!=="\r")cur+=ch}
 if(cur!==""||row.length){row.push(cur);rows.push(row)}
 rows=rows.map(function(r){return r.map(function(v){
  return /^-?\d+(\.\d+)?$/.test(v)?parseFloat(v):v})});
 impDownloadXlsx(rows,filename)}
function impDownloadXlsx(rows,filename,sheetName,opts){opts=opts||{};
 function colName(i){var s="";i++;
  while(i>0){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}
  return s}
 var nCol=Math.max.apply(null,rows.map(function(r){return r.length}).concat([1]));
 var widths=[];for(var wi=0;wi<nCol;wi++){var mw=8;
  rows.forEach(function(r,ri){var v=r[wi];if(v==null)return;
   if(ri===0&&opts.titleRows)return;
   var t=String(v),w=0;t.split("").forEach(function(ch){w+=ch.charCodeAt(0)>255?2:1});
   mw=Math.max(mw,Math.min(42,w+2))});widths.push(mw)}
 var hdr=opts.headerRow!=null?opts.headerRow:0;
 var sheet='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  +'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'
  +'<sheetViews><sheetView workbookViewId="0"><pane ySplit="'+(hdr+1)
  +'" topLeftCell="A'+(hdr+2)+'" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
  +'<sheetFormatPr defaultRowHeight="18"/><cols>'
  +widths.map(function(w,i){return '<col min="'+(i+1)+'" max="'+(i+1)
   +'" width="'+w+'" customWidth="1"/>'}).join("")+"</cols>"
  +"<sheetData>"
  +rows.map(function(r,ri){
    var isTitle=opts.titleRows&&ri===0,isHead=ri===hdr,
     isTotal=ri>hdr&&/^(累计|合计|总计)/.test(String(r[1]||r[0]||""));
    return '<row r="'+(ri+1)+'"'+(isTitle?' ht="26" customHeight="1"':"")+'>'
     +r.map(function(c,ci){
      var req=ri===0&&/\*$/.test(String(c||""));
      var st=req?1:isTitle?2:isHead?3:isTotal?5:0;
      if(typeof c==="number"&&isFinite(c))
       return '<c r="'+colName(ci)+(ri+1)+'" s="'+(isHead||isTotal?st:4)+'"><v>'
        +(Math.round(c*100)/100)+"</v></c>";
      return '<c r="'+colName(ci)+(ri+1)+'" s="'+st
       +'" t="inlineStr"><is><t>'
       +impXmlEsc(c)+"</t></is></c>"}).join("")+"</row>"}).join("")
  +"</sheetData>"
  +(opts.titleRows?'<mergeCells count="1"><mergeCell ref="A1:'
   +colName(nCol-1)+'1"/></mergeCells>':"")
  +'<pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/>'
  +'</worksheet>';
 var blob=impZipStore([
  {name:"[Content_Types].xml",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
   +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
   +'<Default Extension="xml" ContentType="application/xml"/>'
   +'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.worksheet+xml"/>'
   +'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
   +"</Types>"},
  {name:"_rels/.rels",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
   +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
   +"</Relationships>"},
  {name:"xl/workbook.xml",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
   +'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
   +'<sheets><sheet name="'+impXmlEsc(String(sheetName||"报表").slice(0,31))+'" sheetId="1" r:id="rId1"/></sheets></workbook>'},
  {name:"xl/_rels/workbook.xml.rels",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
   +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
   +'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
   +"</Relationships>"},
  {name:"xl/styles.xml",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
   +'<numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts>'
   +'<fonts count="5"><font><sz val="11"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="11"/><color rgb="FFFF0000"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="16"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'
   +'<fills count="5"><fill><patternFill patternType="none"/></fill>'
   +'<fill><patternFill patternType="gray125"/></fill>'
   +'<fill><patternFill patternType="solid"><fgColor rgb="FFFFE4E2"/>'
   +'<bgColor rgb="FFFFE4E2"/></patternFill></fill>'
   +'<fill><patternFill patternType="solid"><fgColor rgb="FF3A2E14"/>'
   +'<bgColor rgb="FF3A2E14"/></patternFill></fill>'
   +'<fill><patternFill patternType="solid"><fgColor rgb="FFF3E8CC"/>'
   +'<bgColor rgb="FFF3E8CC"/></patternFill></fill></fills>'
   +'<borders count="2"><border/>'
   +'<border><left style="thin"><color rgb="FFB9A77C"/></left>'
   +'<right style="thin"><color rgb="FFB9A77C"/></right>'
   +'<top style="thin"><color rgb="FFB9A77C"/></top>'
   +'<bottom style="thin"><color rgb="FFB9A77C"/></bottom></border></borders>'
   +'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
   +'<cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>'
   +'<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>'
   +'<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
   +'<xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
   +'<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'
   +'<xf numFmtId="164" fontId="4" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/></cellXfs>'
   +"</styleSheet>"},
  {name:"xl/worksheets/sheet1.xml",text:sheet}]);
 var a=document.createElement("a");
 a.href=URL.createObjectURL(blob);a.download=filename;a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href)},2000)}
function memberImportExportHtml(){
 return '<div class="card" id="memberImportExport" style="border:1.5px solid var(--primary)">'
  +'<h3 style="font-size:19px">会员导入</h3>'
  +'<p class="muted">先下载模板照格式填，或直接选已有的 Excel/CSV 文件：导入前可核对字段对应、预览每一行，并选重复手机号怎么处理（跳过/更新资料/覆盖余额积分/累加）。</p>'
  +'<p class="muted">手机号和会员卡号至少填一项（红色标注），同号多个会员填不同卡号区分；一个卡号只对应一个会员卡；余额积分按行记。</p>'
  +'<div class="row">'
  +'<label class="btn pri big">导入会员（Excel/CSV）'
  +'<input type="file" id="member-import-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label>'
  +'<span class="muted" id="member-import-result"></span></div>'
  +memberImportTplHtml()+'</div>';
}
/* ---------- 会员卡调整储值金额 ---------- */
var baMode="delta",baMemberId="";
function baRound(v){return Math.round(v*100)/100}
function baDelta(m){
 if(baMode==="target"){var tEl=$("#ba-target");if(!tEl||tEl.value==="")return null;
  return baRound((parseFloat(tEl.value)||0)-m.balance)}
 var aEl=$("#ba-amt");if(!aEl||aEl.value==="")return null;
 return baRound(parseFloat(aEl.value)||0)}
function baRefresh(){
 var m=memberById(baMemberId),pv=$("#ba-preview");if(!m||!pv)return;
 var d=baDelta(m);
 if(d===null){pv.className="ba-preview";pv.textContent="调整后余额 "+money(m.balance);return}
 var after=baRound(m.balance+d);
 /* 储值退款(负数+选了原流水): 预览含赠送扣回, 与实际落账一致 */
 var _rlEl=$("#ba-refund-ledger");
 if(d<0&&baMode==="delta"&&_rlEl&&_rlEl.value){
  var _pv=rechargeRefundPreview(m,_rlEl.value,-d);
  if(_pv){pv.className="ba-preview"+(_pv.balanceAfter<0||_pv.over?" bad":"");
   pv.textContent="退本金 "+money(_pv.cash)
    +(_pv.giftClaw>0?" · 赠送扣回 "+money(_pv.giftClaw)
     +(_pv.rule==="proportional"?"（按比例）":""):"")
    +" · 调整后余额 "+money(_pv.balanceAfter)
    +"（-"+money(_pv.cash+_pv.giftClaw)+"）"
    +(_pv.over?" · 超原笔可退金额":"")
    +(_pv.balanceAfter<0?" · 余额不足":"");return}}
 pv.className="ba-preview"+(after<0?" bad":"");
 pv.textContent="调整后余额 "+money(after)+"（"+(d>0?"+":"")+money(d)+"）"
  +(after<0?" · 余额不能为负":"")}
function baPickHtml(q){
 q=(q||"").trim().toLowerCase();
 if(!q)return"";
 var list=S.members.filter(function(m){return !q
  ||m.name.toLowerCase().indexOf(q)>=0||String(m.phone).indexOf(q)>=0
  ||(m.cardNo||"").toLowerCase().indexOf(q)>=0});
 if(!list.length)return '<p class="muted" style="padding:14px 0">暂无会员，先在会员页开卡</p>';
 return list.map(function(m){
  return '<button data-act="ba-pick-member" data-id="'+m.id+'"'
   +(typeof baMemberId!=="undefined"&&baMemberId===m.id?' class="on"':"")+'>'
   +'<span class="grow"><span class="pick-name">'+esc(m.name)
   +'</span><span class="pick-level">'+esc(m.level)+'</span>'
   +'<span class="pick-sub">'+esc(maskPhone(m.phone))+" · 卡号 "+esc(m.cardNo||"—")+"</span></span>"
   +'<span class="bal">'+money(m.balance)+"</span>"
   +'<span class="pick-act">调整储值 ›</span></button>'}).join("")}

/* 办会员去储值：直接在储值界面办，不弹窗，带新会员 */
function rcInlineHtml(){
 var mid=window._rcInlineMemberId;if(!mid)return "";
 var mm=memberById(mid);if(!mm)return "";
 var rp=rechargePromo(mm);
 var amts=Array.from(new Set((S.rechargePacks||[])
  .filter(function(pk){return packOk(pk,mm)}).map(function(pk){return pk.amt})))
  .sort(function(a,b){return a-b});
 var first=amts.length?amts[0]:500;window._rcFirstAmt=first;
 return '<div id="rcInline" style="margin-top:18px;background:var(--surface);color:var(--text);'
  +'border:1.5px solid #c9a86a;box-shadow:0 0 0 2px #fff;border-radius:20px;padding:20px 22px">'
  +'<div class="row"><h3 style="margin:0;font-size:21px">储值充值 · '+esc(mm.name)+'</h3>'
  +'<span class="grow"></span><span class="muted">卡号 '+esc(mm.cardNo)+' · '+esc(mm.level)
  +' · 余额 '+money(mm.balance)+' · 积分 '+mm.points+'</span></div>'
  +(rp?'<p class="muted">进行中活动「'+esc(rp.name)+'」：充 '+rp.amt+' 送 '+rp.gift+'，赠送自动算好，可改。</p>'
    :'<p class="muted">暂无进行中的充值活动，赠送金额和赠送积分可手动填。</p>')
  +'<div class="ba-seg"><button class="on" data-act="rc-mode" data-v="fixed">固定储值</button>'
  +'<button data-act="rc-mode" data-v="custom">自定义储值</button></div>'
  +'<div class="rc-tiers" id="rc-tiers">'
  +(amts.length?amts.map(function(v){
     var g=rcGiftFor(v,mm),pt=rcPointsFor(mm,v);
     return '<button class="rc-tier" data-act="rc-tier" data-v="'+v+'"><b>充 '+v+'</b>'
      +'<span>赠送金额 '+g+' · 赠送积分 '+pt+' 分<br>到账 '+(v+g)+'</span></button>'}).join("")
    :'<p class="muted">暂无可用储值套餐，用自定义储值</p>')+'</div>'
  +'<label class="f" id="rc-custom-f" style="display:none"><span>自定义储值金额（元）</span>'
  +'<input id="rc-amt" type="number" min="0" step="0.01" placeholder="填实收储值金额，如 500" value="'+first+'"'
  +' oninput="rcMode=\'custom\';rcAuto();rcRefresh()"></label>'
  +'<div class="cols"><label class="f"><span>赠送金额（元）</span>'
  +'<input id="rc-gift" type="number" min="0" step="0.01" value="'+rcGiftFor(first,mm)+'" oninput="rcRefresh()"></label>'
  +'<label class="f"><span>赠送积分</span>'
  +'<input id="rc-points" type="number" min="0" step="1" value="'+rcPointsFor(mm,first)+'" oninput="rcRefresh()"></label>'
  +'<label class="f"><span>收款方式（微信/支付宝扫码）</span><select id="rc-method">'
    +payMethodOptionsHtml()+'</select></label></div>'
  +'<label class="f"><span>助力/推荐人手机号（没有可不填）</span><input id="rc-inviter" placeholder="填推荐人手机号"></label>'
  +commissionFieldHtml("rc-commission",mm.commissionPerson)
  +'<div class="ba-preview" id="rc-preview"></div>'
  +'<p class="muted" id="rc-pay-note"></p>'
  +'<label class="f"><span>微信/支付宝扫码：扫客人付款码（不扫则出示收款码给客人扫）</span>'
  +'<input id="rc-auth" inputmode="numeric" placeholder="扫客人微信/支付宝付款码" aria-label="储值付款码"></label>'
  +'<div id="rc-pay-qr" style="text-align:center;margin-top:8px"></div>'
  +'<p id="rc-pay-status" style="font-weight:800"></p>'
  +'<div class="foot"><button class="btn" data-act="rc-inline-close">取消</button>'
  +'<button class="btn pri big" data-act="member-recharge-do" data-id="'+mm.id+'">确认储值</button></div></div>'}
function memberRechargeHeroHtml(){
 ensureMemberCfg();
 var bal=S.members.reduce(function(s,m){return s+m.balance},0);
 var giftBal=S.members.reduce(function(s,m){return s+(m.giftBalance||0)},0);
 var month=localToday().slice(0,7);
 var monthIn=allMemberLedger().filter(function(x){
   return (x.type==="储值"||x.type==="储值赠送")&&String(x.time).slice(0,7)===month})
  .reduce(function(s,x){return s+x.amount},0);
 var promos=S.memberPromos.filter(function(p){
  return p.type==="充值赠送"&&memberPromoActive(p)&&((p.amt>0&&p.gift>0)||(p.tiers||[]).length)});
 var recent=allMemberLedger().filter(function(x){
  return x.type==="储值"||x.type==="储值赠送"||x.type==="储值消费"
   ||x.type==="储值调整"}).slice(0,5);
 return '<div class="recharge-hero" id="memberRecharge"><div class="rh-strip">'
  +'<h3>会员储值</h3><span class="badge b-free" style="font-size:12px;padding:3px 10px">'
  +(promos.length?"储值活动进行中 "+promos.length+" 个":"暂无储值活动")+'</span>'
  +'<div class="rh-stats">'
  +'<div><span class="v">'+S.members.length+' 位</span><span class="l">会员数</span></div>'
  +'<div><span class="v">'+money(bal)+'</span><span class="l">储值余额</span></div>'
  +'<div><span class="v">'+money(giftBal)+'</span><span class="l">赠送余额</span></div>'
  +'<div><span class="v">'+money(monthIn)+'</span><span class="l">本月储值到账</span></div></div>'
  +(promos.length?'<span class="rh-promo">「'+esc(promos[0].name)+'」充 '+promos[0].amt
     +" 送 "+promos[0].gift+"</span>":"")
  +'<div class="rh-btns">'
  +'<button class="rh-main" data-act="member-recharge-pick">＋ 储值充值</button>'
  +'<button class="rh-sub" data-act="rc-promos-open">储值活动</button>'
  +'<button class="rh-sub" data-act="rc-balance-open">余额明细</button>'
  +'<button class="rh-sub" data-act="rc-ledger-open">储值流水</button>'
  +'<button class="rh-sub" data-act="member-balance-pick">调整储值</button></div></div>'
  +rcInlineHtml()
  +"</div>"}
function rcPickHtml(q){
 q=(q||"").trim().toLowerCase();
 if(!q)return"";
 var list=S.members.filter(function(m){return !q
  ||m.name.toLowerCase().indexOf(q)>=0||String(m.phone).indexOf(q)>=0
  ||(m.cardNo||"").toLowerCase().indexOf(q)>=0});
 if(!list.length)return '<p class="muted" style="padding:14px 0">暂无会员，先在会员页开卡</p>';
 return list.map(function(m){
  return '<button data-act="rc-pick-member" data-id="'+m.id+'"'
   +(typeof rcMemberId!=="undefined"&&rcMemberId===m.id?' class="on"':"")+'>'
   +'<span class="grow"><span class="pick-name">'+esc(m.name)
   +'</span><span class="pick-level">'+esc(m.level)+'</span>'
   +'<span class="pick-sub">'+esc(maskPhone(m.phone))+" · 卡号 "+esc(m.cardNo||"—")+"</span></span>"
   +'<span class="bal">'+money(m.balance)+"</span>"
   +'<span class="pick-act">储值充值 ›</span></button>'}).join("")}
var MEM_CHANNELS=["门店开卡","扫码办会员","微信小程序","公众号","抖音","美团","朋友推荐","企业团购","导入","手动添加"];
var MEM_SEGMENTS=["重要价值","重要保持","重要发展","一般会员","新客","沉睡会员","流失预警"];
function memBillStats(m){
 var bs=S.bills.filter(function(b){return !b.voided&&memberOwnsBill(m,b)});
 var last=m.lastVisit||"";
 bs.forEach(function(b){if(b.date>last)last=b.date});
 return{n:bs.length,amt:bs.reduce(function(s,b){return s+(b.paid||0)},0),last:last}}
function memDaysSince(dateStr){
 if(!dateStr)return 9999;
 return Math.floor((new Date(localToday())-new Date(dateStr))/86400000)}
function memRfm(m){
 var st=memBillStats(m);
 var r=memDaysSince(st.last||m.joinedAt);
 var f=st.n,amt=m.totalSpent||st.amt;
 return{r:r,f:f,m:amt,last:st.last}}
function memSegment(m){
 var x=memRfm(m),wake=(S.memberRules||{}).wakeDays||30;
 if(x.f===0&&memDaysSince(m.joinedAt)<=30)return "新客";
 if(x.r>=90)return "流失预警";
 if(x.r>=wake)return "沉睡会员";
 if(x.f>=5&&x.m>=3000&&x.r<=30)return "重要价值";
 if(x.f>=3&&x.m>=1000)return "重要保持";
 if(x.m>=1000||x.f>=2)return "重要发展";
 return "一般会员"}
function memAutoTags(m){
 var t=(m.tags||[]).slice(),seg=memSegment(m);
 if(seg==="重要价值"&&t.indexOf("高价值")<0)t.push("高价值");
 if((m.balance||0)>0&&t.indexOf("储值会员")<0)t.push("储值会员");
 if(m.birthday&&String(m.birthday).slice(5,7)===localToday().slice(5,7)
  &&t.indexOf("生日月")<0)t.push("生日月");
 if(m.cardType==="企业卡"&&t.indexOf("企业")<0)t.push("企业");
 if(m.cardType==="家庭卡"&&t.indexOf("家庭")<0)t.push("家庭");
 return t}
function memSchemeOn(){
 ensureMemberCfg();
 return (S.memberCardSchemes||[]).filter(function(x){return x.on})[0]||null}
function memApplySchemeGift(m,source){
 var sc=memSchemeOn();if(!sc)return null;
 if(sc.giftPoints>0){m.points=(m.points||0)+sc.giftPoints;
  memberLedger(m,"入会积分",0,sc.giftPoints,sc.name+" · "+(source||"办会员"))}
 if(sc.giftCoupon>0)issueCouponTo(m,{name:"新会员立减"+sc.giftCoupon,
  amount:sc.giftCoupon,threshold:sc.giftThreshold||0},sc.name);
 if(sc.giftBalance>0){m.balance+=sc.giftBalance;
  m.giftBalance=(m.giftBalance||0)+sc.giftBalance;
  memberLedger(m,"入会赠送",sc.giftBalance,0,sc.name+" · "+(source||"办会员"))}
 return sc}
function memPointsExpireCheck(manual){
 ensureMemberCfg();
 var days=S.memberRules.pointsValidDays||0;
 if(!days){if(manual)toast("积分有效期设为长期，不清理");return 0}
 var n=0;
 S.members.forEach(function(m){
  /* T778 按批次过期: 只清已到期批次, 未到期批次保留;
     老会员无批次先合成历史批次, 无到期日按有效期从今天起算补生成 */
  pointsBatchReconcile(m,Math.max(0,+m.points||0));
  (m.pointsBatches||[]).forEach(function(b){
   if(+b.remain>0&&!b.expireAt)b.expireAt=couponDatePlus(days)});
  var expired=0,expiredBatches=0;
  (m.pointsBatches||[]).forEach(function(b){
   if(+b.remain>0&&b.expireAt&&localToday()>b.expireAt){
    expired+=+b.remain;expiredBatches++;b.remain=0}});
  if(expired>0){
   m.pointsBatches=m.pointsBatches.filter(function(b){return +b.remain>0});
   m.points=Math.max(0,(+m.points||0)-expired);
   memberLedger(m,"积分过期",0,-expired,
    "积分到期清零（"+expiredBatches+"个批次）");
   pointsBatchRefreshExpire(m);n++}
  else pointsBatchRefreshExpire(m)});
 if(n>0&&typeof save==="function")save(); /* 清零+流水立即落盘, 崩溃不重复记 */
 if(manual){render();toast(n?"已清理 "+n+" 位会员的过期积分":"没有过期积分")}
 return n}
function memberCardSchemeHtml(){
 ensureMemberCfg();
 var h='<div class="card" id="memberScheme" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员卡方案设置</h3>'
  +'<span class="badge b-free">已启用 '
  +S.memberCardSchemes.filter(function(x){return x.on}).length+' 个</span>'
  +'<span class="muted">扫码/小程序办会员按启用方案自动送</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="scheme-add">＋ 新建卡方案</button></div>';
 h+=S.memberCardSchemes.map(function(sc){
  return '<div class="mp-row"'+(sc.on?"":' style="opacity:.62"')+'>'
   +'<div class="mp-main"><b>'+esc(sc.name)+'</b>'
   +'<div class="mp-meta"><span class="badge">'+esc(sc.level||"普通")+'卡</span>'
   +'<span class="badge '+(sc.on?"b-free":"b-gray")+'">'
   +(sc.on?"已启用 · 办会员自动送":"已关闭")+"</span>"
   +(sc.price?'<span class="badge">开卡价 '+money(sc.price)+"</span>":"")
   +(sc.giftCoupon?'<span class="badge">送满'+(sc.giftThreshold||0)
     +"减"+sc.giftCoupon+"券</span>":"")
   +(sc.giftPoints?'<span class="badge">送'+sc.giftPoints+"积分</span>":"")
   +(sc.giftBalance?'<span class="badge">送余额'+money(sc.giftBalance)+"</span>":"")
   +"</div>"
   +'<div class="mp-form" style="margin-top:10px">'
   +'<label class="f"><span>方案名</span><input id="sc-name-'+sc.id+'" value="'+esc(sc.name)+'"></label>'
   +'<label class="f"><span>开卡等级</span><select id="sc-level-'+sc.id+'">'
   +memberLevelsSorted().map(function(l){
     return '<option'+(sc.level===l.name?" selected":"")+">"+esc(l.name)+"</option>"}).join("")
   +"</select></label>"
   +'<label class="f"><span>开卡价（元）</span><input id="sc-price-'+sc.id+'" type="number" min="0" value="'+(sc.price||0)+'"></label>'
   +'<label class="f"><span>送券金额（元）</span><input id="sc-coupon-'+sc.id+'" type="number" min="0" value="'+(sc.giftCoupon||0)+'"></label>'
   +'<label class="f"><span>券门槛（元）</span><input id="sc-th-'+sc.id+'" type="number" min="0" value="'+(sc.giftThreshold||0)+'"></label>'
   +'<label class="f"><span>送积分</span><input id="sc-points-'+sc.id+'" type="number" min="0" value="'+(sc.giftPoints||0)+'"></label>'
   +'<label class="f"><span>送余额（元）</span><input id="sc-balance-'+sc.id+'" type="number" min="0" value="'+(sc.giftBalance||0)+'"></label>'
   +"</div></div>"
   +mktSwitchHtml(sc.on,"scheme-toggle",sc.id)
   +'<button class="btn pri" data-act="scheme-save" data-id="'+sc.id+'">保存</button>'
   +'<button class="mini red" data-act="scheme-del" data-id="'+sc.id+'">删除</button></div>'}).join("");
 return h+"</div>"}
function memberPacksHtml(){
 ensureMemberCfg();
 var h='<div class="card" id="memberPacks" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">储值套餐 · 积分规则</h3>'
  +'<span class="grow"></span>'
  +bulkBtn("pack")+'<button class="btn" data-act="pack-clear-closed">批量清已关闭</button>'
  +'<button class="btn pri big" data-act="pack-add">＋ 新建储值套餐</button></div>'
  +'<div class="tpl-grid" style="margin-top:14px">'
  +S.rechargePacks.slice().sort(function(a,b){
     return (a.sort||0)-(b.sort||0)||a.amt-b.amt}).map(function(pk){
    function F(k,label,val,type){return '<label class="f"><span>'+label
     +'</span><input id="pk-'+k+'-'+pk.id+'" type="'+(type||"number")
     +'" value="'+esc(val==null?"":val)+'"></label>'}
    function SEL(k,label,opts,cur){return '<label class="f"><span>'+label
     +'</span><select id="pk-'+k+'-'+pk.id+'">'
     +opts.map(function(o){return '<option value="'+esc(o[0])+'"'
       +((cur||"")===o[0]?" selected":"")+">"+esc(o[1])+"</option>"}).join("")
     +"</select></label>"}
    return '<div class="tpl-card" id="pack-'+pk.id+'" style="cursor:default;text-align:left'
     +(pk.on?"":";opacity:.92")+'"><b style="color:#1a1408;font-size:18px">'
     +esc(pk.name||("充 "+pk.amt+" 送 "+pk.gift))+"</b>"
     +(pk.on?'<span class="badge b-free">已启用</span>'
       :'<span class="badge" style="background:#3a3d45;color:#fff">已关闭</span>')
     +(pk.tag==="新建"?'<span class="badge" style="background:#b98a45;color:#fff">新建未启用</span>'
       :pk.tag?'<span class="badge b-free">'+esc(pk.tag)+"</span>":"")
     +"<span>充 "+pk.amt+" 送 "+pk.gift+" · 赠积分 "+(pk.points||0)
     +" · 到账 "+(pk.amt+pk.gift)
     +(pk.level?" · "+esc(pk.level):"")
     +(pk.perLimit?" · 每人限购"+pk.perLimit+"次":"")
     +((pk.start||pk.end)?" · "+esc(pk.start||"即日起")+"至"+esc(pk.end||"长期"):"")
     +"</span>"
     +'<div class="mp-form" style="margin-top:8px'
     +((window._packEdit===pk.id||pk.tag==="新建")?"":";display:none")+'">'
     +F("name","套餐名",pk.name||"","text")
     +F("amt","储值额",pk.amt)+F("gift","赠送额",pk.gift)
     +F("points","赠积分",pk.points||0)
     +SEL("giftmode","赠送方式",[["fixed","固定赠送"],["ratio","按比例赠送"]],pk.giftMode||"fixed")
     +F("giftratio","赠送比例（%）",pk.giftRatio||"")
     +SEL("pointsmode","赠积分方式",[["fixed","固定积分"],["ratio","按比例积分"]],pk.pointsMode||"fixed")
     +F("pointsratio","积分比例（每元积分）",pk.pointsRatio||"")
     +F("giftdays","赠送额有效期（天）",pk.giftDays||"")
     +F("baldays","储值有效期（天）",pk.balanceValidDays||"")
     +SEL("level","适用会员等级",[["全部会员","全部会员"]]
       .concat(memberLevelsSorted().map(function(l){return [l.name,l.name]})),
       pk.level||"全部会员")
     +SEL("store","适用门店",[["全部","全部门店"]]
       .concat((S.storeAccounts||[]).map(function(x){
         return [x.id,x.storeName||x.name||x.id]})),pk.storeScope||"全部")
     +SEL("universal","门店通用",[["1","门店通用"],["0","仅本店"]],
       pk.storeUniversal===false?"0":"1")
     +SEL("coupon","赠优惠券",[["","不赠券"]]
       .concat((S.coupons||[]).map(function(c){return [c.id,c.name]})),
       pk.couponId||"")
     +F("couponqty","赠券张数",pk.couponQty||1)
     +SEL("dish","赠菜品",[["","不赠菜"]]
       .concat((S.dishes||[]).map(function(d){return [d.id,d.name]})),
       pk.giftDishId||"")
     +F("perlimit","每人限购次数",pk.perLimit||"")
     +F("maxtimes","单会员最大充值次数",pk.maxRechargeTimes||"")
     +SEL("firstonly","仅首次充值",[["0","不限"],["1","仅首次"]],
       pk.firstRechargeOnly?"1":"0")
     +F("start","开始日期",pk.start||"","date")
     +F("end","结束日期",pk.end||"","date")
     +SEL("showcycle","时段展示",[["","每天"],["weekly","每周几"],["monthly","每月几号"]],
       pk.showCycle||"")
     +F("showday","展示日（每周几0-6/每月几号）",pk.showDay==null?"":pk.showDay)
     +SEL("refundrule","退款赠送额扣回",
       [["deduct","扣回赠送额"],["keep","不扣回"],["proportional","按比例扣回"]],
       pk.refundRule||"proportional")
     +SEL("order","消费顺序",
       [["giftFirst","先赠送后本金"],["principalFirst","先本金后赠送"]],
       pk.consumeOrder||"giftFirst")
     +SEL("invoice","可开发票",[["1","可开"],["0","不可开"]],
       pk.invoice===false?"0":"1")
     +F("multiple","储值倍数规则（2-5倍）",pk.multipleRule||"")
     +F("firstusepct","首次使用储值比例上限（%）",pk.firstUsePct||"")
     +SEL("automatch","自定义储值向下匹配档位",[["1","自动匹配"],["0","不匹配"]],
       pk.autoMatchDown===false?"0":"1")
     +F("tag","推荐标签",pk.tag||"","text")
     +F("sort","排序",pk.sort||"")
     +"</div>"
     +'<div class="row" style="margin-top:10px">'
     +mktSwitchHtml(pk.on,"pack-toggle",pk.id)
     +'<button class="btn" data-act="pack-edit-toggle" data-id="'+pk.id+'">'
     +(window._packEdit===pk.id?"收起":"编辑套餐")+'</button>'
     +'<button class="btn" data-act="pack-copy" data-id="'+pk.id+'">复制套餐</button>'
     +'<button class="btn" data-act="pack-copy-text" data-id="'+pk.id+'">复制内容</button>'
     +'<button class="btn pri" data-act="pack-save" data-id="'+pk.id+'">保存</button>'
     +'<button class="mini red" data-act="pack-del" data-id="'+pk.id+'">删除</button>'
     +"</div></div>"}).join("")
  +"</div>"
  +'<div class="row" style="margin-top:16px"><h4 style="margin:0">积分规则</h4>'
  +'<span class="grow"></span><button class="btn" data-act="points-rule-toggle">'
  +(window._ptsRuleOpen?"收起":"展开积分规则")+'</button></div>'
  +'<div class="cols" style="margin-top:12px'
  +(window._ptsRuleOpen?"":";display:none")+'"><div>'
  +'<label class="f"><span>积分有效期（天，0=长期）</span>'
  +'<input id="mr-points-days" type="number" min="0" value="'
  +(S.memberRules.pointsValidDays||0)+'"></label>'
  +'<label class="f"><span>积分过期提前提醒（天）</span>'
  +'<input id="mr-points-warn" type="number" min="0" value="'
  +(S.memberRules.pointsWarnDays||30)+'"></label>'
  +'<label class="f"><span>兑换门槛（最低积分，0=不限）</span>'
  +'<input id="mr-pts-min" type="number" min="0" value="'
  +(S.memberRules.ptsExMin||0)+'"></label>'
  +'<label class="f"><span>每人每日兑换次数（0=不限）</span>'
  +'<input id="mr-pts-dtimes" type="number" min="0" value="'
  +(S.memberRules.ptsExDailyTimes||0)+'"></label>'
  +'<label class="f"><span>每人每日兑换积分上限（0=不限）</span>'
  +'<input id="mr-pts-dpoints" type="number" min="0" value="'
  +(S.memberRules.ptsExDailyPoints||0)+'"></label>'
  +'<label class="f"><span>兑菜品（每1元菜价所需积分）</span>'
  +'<input id="mr-pts-dishrate" type="number" min="1" value="'
  +(S.memberRules.ptsDishPerYuan||10)+'"></label>'
  +"</div><div>"
  +'<div class="row" style="flex-wrap:wrap;gap:14px;margin-bottom:12px">'
  +[["mr-pts-balance","兑余额",S.memberRules.ptsExBalance],
    ["mr-pts-coupon","兑优惠券",S.memberRules.ptsExCoupon],
    ["mr-pts-dish","兑菜品",S.memberRules.ptsExDish],
    ["mr-pts-gift","兑礼品",S.memberRules.ptsExGift]].map(function(o){
     return '<label class="switch"><input type="checkbox" id="'+o[0]+'"'
      +(o[2]!==false?" checked":"")+"> "+o[1]+"</label>"}).join("")
  +"</div>"
  +'<h4 style="margin:4px 0 8px">积分兑礼品</h4>'
  +(S.pointsGifts||[]).map(function(g){
    return '<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">'
     +'<label class="switch"><input type="checkbox" id="pg-on-'+g.id+'"'
     +(g.on?" checked":"")+"> 启用</label>"
     +'<label class="f" style="margin:0"><span>礼品名</span><input id="pg-name-'+g.id+'" value="'+esc(g.name)+'"></label>'
     +'<label class="f" style="margin:0"><span>所需积分</span><input id="pg-points-'+g.id+'" type="number" min="1" value="'+(g.points||0)+'"></label>'
     +'<label class="f" style="margin:0"><span>加现金（元）</span><input id="pg-cash-'+g.id+'" type="number" min="0" value="'+(g.cash||0)+'"></label>'
     +'<label class="f" style="margin:0"><span>库存</span><input id="pg-stock-'+g.id+'" type="number" min="0" value="'+(g.stock||0)+'"></label>'
     +'<label class="f" style="margin:0"><span>每人限兑</span><input id="pg-limit-'+g.id+'" type="number" min="0" value="'+(g.perLimit||0)+'"></label>'
     +'<button class="mini red" data-act="points-gift-del" data-id="'+g.id+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-bottom:12px"><button class="btn" data-act="points-gift-add">＋ 新建礼品</button></div>'
  +'<div class="row"><button class="btn pri" data-act="points-rule-save">保存积分规则</button>'
  +'<button class="btn" data-act="points-expire-clean">清理过期积分</button></div>'
  +"</div></div></div>";
 return h}
function memberAssetsHtml(){
 ensureMemberCfg();
 var all=[];
 S.members.forEach(function(m){(m.cards||[]).forEach(function(c){
  all.push({m:m,c:c})})});
 var giftCards=all.filter(function(x){return x.c.kind==="礼品卡"});
 var h='<div class="card" id="memberAssets" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员资产 · 券包 / 权益卡 / 礼品卡</h3>'
  +'<span class="badge">卡包共 '+all.length+' 张</span>'
  +'<span class="badge">未用券 '
  +S.members.reduce(function(n,m){return n+(m.coupons||[]).filter(function(c){return !c.used}).length},0)
  +' 张</span></div>'
  +'<div class="mp-form">'
  +'<label class="f"><span>会员</span><select id="as-member">'+mktMemberOptions(false)+"</select></label>"
  +'<label class="f"><span>卡种</span><select id="as-kind">'
  +["次卡","月卡","季卡","年卡","权益卡","礼品卡","券包","等级卡","周期权益卡","储值卡","卡包"].map(function(k){
    return "<option>"+k+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>卡名</span><input id="as-name" placeholder="如 10次卡"></label>'
  +'<label class="f"><span>售价（元）</span><input id="as-price" type="number" min="0" value="99"></label>'
  +'<label class="f"><span>每次抵扣/面额（元）</span><input id="as-amount" type="number" min="0" value="20"></label>'
  +'<label class="f"><span>折扣（折，0=不用）</span><input id="as-disc" type="number" min="0" step="0.1" value="0"></label>'
  +'<label class="f"><span>使用门槛（元）</span><input id="as-th" type="number" min="0" value="0"></label>'
  +'<label class="f"><span>可用次数/券张数</span><input id="as-uses" type="number" min="1" value="10"></label>'
  +'<label class="f"><span>有效期（天）</span><input id="as-valid" type="number" min="1" value="180"></label>'
  +'<label class="f"><span>收款方式</span><select id="as-pay"><option>微信</option>'
  +"<option>支付宝</option><option>现金</option><option>刷卡</option></select></label>"
  +'<label class="f"><span>适用菜品</span><select id="as-dish"><option value="">全部菜品</option>'
  +(S.dishes||[]).map(function(d){return '<option value="'+d.id+'">'+esc(d.name)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>适用分类</span><select id="as-cat"><option value="">全部分类</option>'
  +Array.from(new Set((S.dishes||[]).map(function(d){return d.cat}).filter(Boolean)))
    .map(function(c){return "<option>"+esc(c)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>适用渠道</span><select id="as-channels">'
  +'<option value="">全部渠道</option><option>堂食</option><option>外卖</option><option>自提</option>'
  +'<option value="堂食,自提">堂食+自提</option></select></label>'
  +'<label class="f"><span>适用门店</span><select id="as-store"><option value="全部">全部门店</option>'
  +(S.storeAccounts||[]).map(function(x){return '<option value="'+x.id+'">'
    +esc(x.storeName||x.name||x.id)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>可用时段起</span><input id="as-tfrom" type="time"></label>'
  +'<label class="f"><span>可用时段止</span><input id="as-tto" type="time"></label>'
  +pickChecks("as-wd","可用星期（不选=每天）",weekdayOpts(),"",true)
  +'<label class="f"><span>每日限用次数</span><input id="as-dailylimit" type="number" min="0" value="0"></label>'
  +'<label class="f"><span>能否转赠</span><select id="as-transfer"><option value="0">不可转赠</option><option value="1">可转赠</option></select></label>'
  +'<label class="f"><span>退款规则</span><select id="as-refund">'
  +'<option value="proportional">按剩余次数比例退</option>'
  +'<option value="full">未使用全额退</option>'
  +'<option value="none">不可退款</option></select></label>'
  +'<label class="f"><span>库存数量（0不限）</span><input id="as-stock" type="number" min="0" value="0"></label>'
  +'<label class="f"><span>售卖开始日期</span><input id="as-sellstart" type="date"></label>'
  +'<label class="f"><span>售卖结束日期</span><input id="as-sellend" type="date"></label>'
  +'<label class="f"><span>续卡优惠价（元）</span><input id="as-renewprice" type="number" min="0" value="0"></label>'
  +'<label class="f"><span>到期提醒天数</span><input id="as-reminddays" type="number" min="0" value="7"></label>'
  +'<label class="f"><span>权益周期</span><select id="as-cycle">'
  +'<option value="">不周期</option><option value="weekly">每周</option>'
  +'<option value="monthly">每月</option></select></label>'
  +'<label class="f"><span>每周期次数/发券张数</span><input id="as-cycleuses" type="number" min="0" value="0"></label>'
  +'<label class="f"><span>卡面颜色</span><select id="as-color">'
  +[["#a97c3f","黑金"],["#c0392b","红"],["#2471a3","蓝"],["#1e8449","绿"],["#7d3c98","紫"],["#222222","黑"]]
    .map(function(o){return '<option value="'+o[0]+'">'+o[1]+"</option>"}).join("")
  +"</select></label>"
  +"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="asset-sell">售卖发卡</button>'
  +'<span class="muted">结账选卡核销</span></div>';
 if(all.length){
  h+='<div style="overflow-x:auto;margin-top:16px"><table><tr><th>会员</th><th>卡种/卡名</th>'
   +"<th>权益</th><th>剩余次数</th><th>有效期至</th><th>状态</th><th>操作</th></tr>"
   +all.slice(0,30).map(function(x){var c=x.c;
     return "<tr><td><b>"+esc(x.m.name)+"</b><div class=\"muted\">"+esc(maskPhone(x.m.phone))
      +"</div></td><td>"
      +'<span class="badge" style="background:'+esc(c.color||"#a97c3f")
      +';color:#fff">'+esc(c.kind||"")+"</span> "+esc(c.name)
      +(c.cycle?'<div class="muted">每'+(c.cycle==="weekly"?"周":"月")
        +"重置 "+(c.cycleUses||0)+" 次</div>":"")
      +(c.storeScope&&c.storeScope!=="全部"
        ?'<div class="muted">仅指定门店</div>':'<div class="muted">跨店核销</div>')
      +(c.code?'<div class="muted">'+esc(c.code)+"</div>":"")+"</td><td>"
      +(c.discount>0&&c.discount<10?c.discount+"折":"满"+(c.threshold||0)+"减"+(c.amount||0))
      +"</td><td>"+(c.usesLeft==null?"不限":c.usesLeft)+"</td><td>"
      +esc(c.expireAt||"长期")+"</td><td>"
      +'<span class="badge '+(memCardUsable(c)?"b-free":"b-gray")+'">'
      +(memCardUsable(c)?"可用":esc(c.status||"已用完/过期"))+"</span></td><td>"
      +'<button class="mini" data-act="card-use" data-id="'+x.m.id
      +'" data-card="'+c.id+'">核销一次</button>'
      +'<button class="mini" data-act="card-toggle" data-id="'+x.m.id
      +'" data-card="'+c.id+'">'+(c.status==="冻结"?"解冻":"冻结")+"</button>"
      +'<button class="mini" data-act="card-transfer" data-id="'+x.m.id
      +'" data-card="'+c.id+'">转赠</button>'
      +(c.status==="已退款"?"":'<button class="mini" data-act="card-refund" data-id="'+x.m.id
      +'" data-card="'+c.id+'">退款</button>')
      +'<button class="mini" data-act="card-renew" data-id="'+x.m.id
      +'" data-card="'+c.id+'">续卡</button>'
      +'<button class="mini red" data-act="card-del" data-id="'+x.m.id
      +'" data-card="'+c.id+'">退卡删除</button></td></tr>'}).join("")
   +"</table></div>"}
 else h+='<p class="muted">暂无权益卡/礼品卡</p>';
 return h+"</div>"}
var memSegSel="全部";
function memberRfmHtml(){
 ensureMemberCfg();
 var counts={};MEM_SEGMENTS.forEach(function(sg){counts[sg]=0});
 S.members.forEach(function(m){counts[memSegment(m)]++});
 var tagCounts={};
 S.members.forEach(function(m){memAutoTags(m).forEach(function(t){
  tagCounts[t]=(tagCounts[t]||0)+1})});
 var list=memSegSel==="全部"?S.members
  :S.members.filter(function(m){return memSegment(m)===memSegSel});
 var h='<div class="card" id="memberRfm" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">标签画像 · RFM 圈人</h3>'
  +'<span class="muted">R最近消费 · F消费次数 · M累计金额</span></div>'
  +'<div class="row" style="margin-top:14px;flex-wrap:wrap">'
  +["全部"].concat(MEM_SEGMENTS).map(function(sg){
    return '<button class="chip'+(memSegSel===sg?" on":"")
     +'" data-act="rfm-seg" data-id="'+sg+'">'+sg+" "
     +(sg==="全部"?S.members.length:counts[sg])+"</button>"}).join("")
  +"</div>"
  +'<div class="row" style="margin-top:10px;flex-wrap:wrap"><b>标签</b>'
  +Object.keys(tagCounts).map(function(t){
    return '<span class="badge">'+esc(t)+" "+tagCounts[t]+"人</span>"}).join("")
  +"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri" data-act="rfm-coupon">给圈选人群发券</button>'
  +'<button class="btn" data-act="rfm-sms">给圈选人群发短信</button>'
  +'<span class="muted">当前圈选 '+list.length+' 人</span></div>';
 if(list.length){
  h+='<div style="overflow-x:auto;margin-top:14px"><table><tr><th>会员</th><th>人群</th>'
   +"<th>R天</th><th>F次</th><th>M累计</th><th>标签</th><th>渠道</th></tr>"
   +list.slice(0,20).map(function(m){var x=memRfm(m);
     return "<tr><td><b>"+esc(m.name)+"</b><div class=\"muted\">"+esc(maskPhone(m.phone))
      +"</div></td><td>"+esc(memSegment(m))+"</td><td>"
      +(x.r>=9999?"—":x.r)+"</td><td>"+x.f+"</td>"
      +'<td class="money">'+money(x.m)+"</td><td>"
      +memAutoTags(m).map(esc).join("、")+"</td><td>"
      +esc(m.source||"")+"</td></tr>"}).join("")
   +"</table></div>"}
 return h+"</div>"}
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
function smsRecordsHtml(){
 var all=S.smsQueue||[];
 var types=["全部类型"].concat(Array.from(new Set(all.map(function(x){
  return x.kind||"短信"}))));
 var q=smsRecQ.trim().toLowerCase();
 var list=all.filter(function(x){
  if(smsRecType!=="全部类型"&&(x.kind||"短信")!==smsRecType)return false;
  if(smsRecStatus==="成功"&&String(x.status||"").indexOf("成功")<0)return false;
  if(smsRecStatus==="失败"&&String(x.status||"").indexOf("失败")<0)return false;
  if(!q)return true;
  return (x.name||"").toLowerCase().indexOf(q)>=0
   ||String(x.phone||"").indexOf(q)>=0
   ||(x.text||"").toLowerCase().indexOf(q)>=0});
 var okN=all.filter(function(x){return String(x.status||"").indexOf("成功")>=0}).length;
 var failN=all.filter(function(x){return String(x.status||"").indexOf("失败")>=0}).length;
 var billed=all.reduce(function(s,x){return s+(x.billed||0)},0);
 var bal=(S.smsAccount&&S.smsAccount.balance!=null)?S.smsAccount.balance:"—";
 var h='<h3 style="margin-top:20px">发送记录</h3>'
  +'<p class="muted">共 '+all.length+" 条 · 成功 "+okN+" · 失败 "+failN
  +" · 已扣 "+billed+" 条 · 短信余额 "+bal+" 条</p>"
  +'<div class="row" style="margin:10px 0 6px">'
  +'<input id="sms-rec-q" class="grow" placeholder="会员 / 手机号 / 内容" value="'
  +esc(smsRecQ)+'" aria-label="短信记录查询">'
  +'<select id="sms-rec-type" aria-label="短信类型">'
  +types.map(function(t){return '<option'+(smsRecType===t?" selected":"")+">"
    +esc(t)+"</option>"}).join("")+"</select>"
  +'<select id="sms-rec-status" aria-label="发送状态">'
  +["全部状态","成功","失败"].map(function(t){
    return '<option'+(smsRecStatus===t?" selected":"")+">"+t+"</option>"}).join("")
  +"</select>"
  +'<button class="btn pri" data-act="sms-rec-search">查询</button>'
  +'<button class="btn" data-act="sms-rec-clear">清空</button></div>';
 if(!list.length)return h+'<p class="muted">暂无符合条件的发送记录</p>';
 h+='<div style="overflow-x:auto"><table><tr><th>时间</th><th>会员</th><th>手机号</th>'
  +"<th>内容</th><th>类型</th><th>结果</th><th>扣条数</th><th>余额</th></tr>"
  +list.slice(0,30).map(function(x){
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
  +(list.length>30?'<p class="muted">只显示前 30 条，缩小查询范围看更多。</p>':"");
 return h}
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
function vMembers(){
 ensureMemberCfg();
 var st=S.store;
 var jump=[["memberRecharge","储值充值","充值 · 活动 · 余额 · 流水"],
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
  ["memberImportExport","会员导入","CSV · Excel · 模板设置"]];
 var h=memberRechargeHeroHtml();

 h+=memberCardSchemeHtml();
 h+=memberLevelsHtml();
 h+=memberPromosHtml();
 h+=memberPacksHtml();
 h+=memberAssetsHtml();
 h+=memberFinanceFlowHtml();
 h+=memberRfmHtml();
 h+=memberWakeHtml();
 h+=memberReportHtml();
 /* 会员查询 + 列表 */
 if(memLevelF!=="全部等级"&&!existingMemberLevels().some(function(l){return l.name===memLevelF}))memLevelF="全部等级";
 var q=memSearchQ.trim().toLowerCase();
 var list=S.members.filter(function(m){
  if(memLevelF!=="全部等级"&&m.level!==memLevelF)return false;
  if(memCardF!=="全部状态"&&m.cardStatus!==memCardF)return false;
  if(!q)return true;
  return m.name.toLowerCase().indexOf(q)>=0||String(m.phone).indexOf(q)>=0
   ||(m.cardNo||"").toLowerCase().indexOf(q)>=0});
 h+=memberCardQueryHtml();
 var _pages=Math.max(1,Math.ceil(list.length/MEM_PAGE_SIZE));
 if(memPage>_pages)memPage=_pages;if(memPage<1)memPage=1;
 var pageList=list.slice((memPage-1)*MEM_PAGE_SIZE,memPage*MEM_PAGE_SIZE);
 h+='<div class="card" id="memberList" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员查询</h3>'
  +'<span class="muted">共 '+S.members.length+' 人 · 查到 '+list.length+' 人 · 余额合计 '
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
  +'<button class="btn" data-act="member-search-clear">清空</button></div>'
  +(list.length?'<div class="mem-scroll"><table class="mem-table"><tr><th>编辑</th><th>姓名</th><th>性别</th><th>手机号 / 卡号</th><th>等级</th><th>总余额</th><th>储值余额</th><th>赠送余额</th><th>积分</th><th>累计消费</th><th>关联消费金额</th><th>关联消费次数</th><th>升级进度</th><th>生日</th><th>优惠券</th><th>办卡时间</th><th>创建门店</th><th>关联积分卡</th><th>卡状态</th></tr>'
   +pageList.map(function(m){var nx=nextLevelOf(m);
    var unused=(m.coupons||[]).filter(function(c){return !c.used});
    var fam=Array.isArray(m.familyPhones)?m.familyPhones:String(m.familyPhones||"").split(/[,，、\s]+/).filter(Boolean);
    var linked=S.members.filter(function(x){return x.id!==m.id&&(fam.indexOf(x.phone)>=0
     ||(Array.isArray(x.familyPhones)&&x.familyPhones.indexOf(m.phone)>=0))});
    var phones=[m.phone].concat(linked.map(function(x){return x.phone}));
    var linkAmt=memberSpentBills(m)+linked.reduce(function(a,x){return a+memberSpentBills(x)},0);
    var linkCnt=(S.bills||[]).filter(function(b){return !b.voided&&(memberOwnsBill(m,b)||linked.some(function(x){return memberOwnsBill(x,b)}))}).length;
    var _sr=storeRecOf(m.storeId||S.currentStoreId);
    var createStore=_sr?(_sr.storeName||_sr.name||"本店"):((S.store&&S.store.name)||"本店");
    var linkCards=linked.map(function(x){return x.cardNo||x.phone})
     .concat((m.cards||[]).map(function(c){return (c.name||c.kind||"卡")+(c.code?" "+c.code:"")}));
    return '<tr><td><button class="mini" data-act="member-detail" data-id="'+m.id+'">编辑</button>'
     +' <button class="mini red" data-act="member-del" data-id="'+m.id+'">删除会员</button></td><td><b>'+esc(m.name)+"</b></td><td>"+esc(m.gender||"—")+"</td><td>"+esc(maskPhone(m.phone))
     +'<div class="muted">'+esc(m.cardNo||"")+"</div></td><td>"
     +'<select data-member-level="'+m.id+'" aria-label="会员等级" style="min-height:38px;padding:6px 9px">'
     +existingMemberLevels().map(function(l){
       return '<option'+(l.name===m.level?" selected":"")+">"+esc(l.name)+"</option>"}).join("")+"</select>"
     +'</td><td class="money"><b>'+money(m.balance||0)+'</b></td><td class="money">'+money(Math.max(0,(m.balance||0)-(m.giftBalance||0)))+'</td><td class="money">'+money(m.giftBalance||0)+"</td><td>"+m.points+"</td><td>"
     +money(memberSpentBills(m))+'</td><td class="money">'+money(linkAmt)+"</td><td>"+linkCnt+" 次</td><td>"
     +(nx?"再消费 "+money(Math.max(0,nx.threshold-memberSpentBills(m)))+" 升"+esc(nx.name):"已是最高等级")
     +"</td><td>"+(m.birthday?esc(String(m.birthday).slice(-5)):"—")+"</td><td>"
     +"<button class=\"mini\" data-act=\"member-coupons\" data-id=\""+m.id+"\">"
     +(unused.length?unused.length+" 张未用":"发券")+"</button>"
     +"</td><td>"+esc(m.joinedAt||"—")+"</td><td>"+esc(createStore)+"</td><td>"
     +esc(linkCards.length?linkCards.join("、"):"—")
     +'</td><td><span class="badge '+(m.cardStatus==="正常"?"b-free":"b-res")+'">'
     +esc(m.cardStatus||"正常")+"</span></td></tr>"}).join("")+"</table></div>"
   :'<p class="muted" style="padding:16px 0">暂无会员</p>')
  +(_pages>1?'<div class="row" style="margin-top:10px;align-items:center">'
   +'<button class="btn" data-act="member-page" data-v="prev"'
   +(memPage<=1?" disabled":"")+'>上一页</button>'
   +'<span class="muted">第 '+memPage+' / '+_pages+' 页 · 共 '+list.length+' 人</span>'
   +'<button class="btn" data-act="member-page" data-v="next"'
   +(memPage>=_pages?" disabled":"")+'>下一页</button></div>':"")
  +"</div>";
 h+='<div class="card" id="memberAdd"><h3>手动新增会员（开卡）</h3>'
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
 h+=memberBirthdaySmsHtml();
 h+=memberImportExportHtml();
 return h;
}
