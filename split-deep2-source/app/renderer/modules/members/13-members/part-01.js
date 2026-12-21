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
