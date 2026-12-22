/* split-deep2: modules/members/13-members.js 第2-698行 (part 1/4), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 13-members.js：会员/导入/储值调整（原 index.html 32980-35777 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 会员 ---------- */
var joinDone=null;
function __fsc4366(L){
L.st=(S.store);
if(joinDone){L.m=(joinDone.m);
  return {__r:1,v:('<div class="member-card"><div class="mc-store">'+esc(L.st.name)+' · 会员</div>'
   +'<div class="mc-num">'+esc(L.m.cardNo||L.m.phone)+"</div>"
   +'<div style="color:rgba(245,241,230,.75)">'+esc(L.m.name)+" · "+esc(L.m.level)+"会员</div>"
   +'<div class="mc-row"><div><div class="mc-v">'+L.m.points+'</div><div class="mc-l">积分</div></div>'
   +'<div><div class="mc-v">'+money(L.m.balance)+'</div><div class="mc-l">余额</div></div>'
   +(L.m.coupon&&!L.m.coupon.used?'<div><div class="mc-v">'+L.m.coupon.amount+'</div><div class="mc-l">'
     +esc(L.m.coupon.name)+"（满"+L.m.coupon.threshold+"可用）</div></div>":"")
   +"</div></div>"
   +'<div class="card" style="margin-top:20px;text-align:center"><b style="font-size:17px">'
   +(joinDone.existing?"已是会员":"办会员成功")+"</b>"
   +(L.m.coupon&&!L.m.coupon.used?'<p class="muted">新会员券 '+L.m.coupon.amount+"</p>":"")
   +'<div class="row" style="justify-content:center"><button class="btn" data-act="join-again">换个手机号</button>'
   +'<button class="btn pri" data-act="go" data-v="home">返回首页</button></div></div>')}}
return {__r:1,v:('<div class="join-card">'
  +(safeQr(L.st.logo)?'<img loading="lazy" decoding="async" src="'+esc(safeQr(L.st.logo))+'" alt="店铺店标" style="width:56px;height:56px;object-fit:contain;border-radius:14px;margin-bottom:14px">':"")
  +'<div class="j-name">'+esc(L.st.name)+"</div>"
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
  +(L.st.phone?"电话 "+esc(maskPhone(L.st.phone)):"")+(L.st.phone&&L.st.address?" · ":"")+(L.st.address?esc(L.st.address):"")
  +"</p></div>")}
}
function vJoin(){var L={__this:this,__args:arguments};var __hs=[__fsc4366];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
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
function __fsc104104(__fsL104103){
__fsL104103.base="结账积分"+mpPointsRate(__fsL104103.p)+"倍"
  +(__fsL104103.p.giftPoints>0?"，再赠"+__fsL104103.p.giftPoints+"积分":"")+"，自动计算";
}
function __fsc104106(__fsL104103){
__fsL104103.tiers=((__fsL104103.p.tiers||[]).filter(function(t){return t.amt>0&&t.gift>0}));
__fsL104103.base=__fsL104103.tiers.length?__fsL104103.tiers.map(function(t){return "充 "+t.amt+" 送 "+t.gift}).join("、")
    +"，按最高达档储值时自动到账"
   :"充 "+__fsL104103.p.amt+" 送 "+__fsL104103.p.gift+"，储值时自动到账"
}
function __fsc104108(__fsL104103){
__fsL104103.base="生日"
  +((__fsL104103.p.birthdayBefore||__fsL104103.p.birthdayAfter)
    ?"前"+(__fsL104103.p.birthdayBefore||0)+"天至后"+(__fsL104103.p.birthdayAfter||0)+"天":"当天")
  +(__fsL104103.p.giftDishName?"赠"+__fsL104103.p.giftDishName:"")
  +(__fsL104103.p.gift>0?"，满 "+(__fsL104103.p.amt||0)+" 减 "+__fsL104103.p.gift+"，结账自动抵扣":"，结账提醒赠礼并记流水");
}
function __fsc104110(__fsL104103){
__fsL104103.base="点「发给适用会员」每人发 "+(__fsL104103.p.couponQty||1)+" 张"
   +(__fsL104103.p.couponName?"「"+__fsL104103.p.couponName+"」":"满 "+(__fsL104103.p.amt||0)+" 减 "+__fsL104103.p.gift+" 券")
   +"，结账选券抵扣";
}
function __fsc104112(__fsL104103){
__fsL104103.base=__fsL104103.p.amt+" 积分兑换 "+__fsL104103.p.gift+" 余额，会员列表点「积分兑换」";
}
function __fsc104114(__fsL104103){
if(__fsL104103.p.type==="拉新有礼")__fsL104103.base="新会员首单满 "+(__fsL104103.p.amt||0)
  +" 减 "+(__fsL104103.p.inviteeGift>0?__fsL104103.p.inviteeGift:__fsL104103.p.gift)
  +(__fsL104103.p.inviterGift>0?"，邀请人得 "+__fsL104103.p.inviterGift+" 券":"")+"，结账自动抵扣";
 else if(__fsL104103.p.type==="开卡礼")__fsL104103.base="新会员开卡"
  +((__fsL104103.p.couponName||__fsL104103.p.gift>0)?"发 "+(__fsL104103.p.couponQty||1)+" 张"
    +(__fsL104103.p.couponName?"「"+__fsL104103.p.couponName+"」":"满 "+(__fsL104103.p.amt||0)+" 减 "+__fsL104103.p.gift+" 券"):"")
  +(__fsL104103.p.giftPoints>0?"、赠"+__fsL104103.p.giftPoints+"积分":"")
  +(__fsL104103.p.openBalance>0?"、赠余额 "+__fsL104103.p.openBalance:"")+"，开卡自动到账";
 else if(__fsL104103.p.type==="沉睡唤醒")__fsL104103.base="给 "+(__fsL104103.p.wakeDays||30)
  +" 天没消费的会员发满 "+(__fsL104103.p.amt||0)+" 减 "+__fsL104103.p.gift+" 唤醒券";
 else if(__fsL104103.p.discountRate>0&&__fsL104103.p.discountRate<10)
  __fsL104103.base=(__fsL104103.p.amt>0?"满 "+__fsL104103.p.amt+" ":"")+__fsL104103.p.discountRate+"折"
   +(__fsL104103.p.maxOff>0?"，最高抵 "+__fsL104103.p.maxOff:"")+"，结账自动抵扣";
 else __fsL104103.base=__fsL104103.p.gift>0?"满 "+(__fsL104103.p.amt||0)+" 减 "+__fsL104103.p.gift+"，结账选会员自动抵扣":"按活动说明执行";
}
function __fsc104116(__fsL104103){
if(__fsL104103.p.type==="积分兑换日"){var __fso104113=__fsc104112(__fsL104103);if(__fso104113&&(__fso104113.__r||__fso104113.__b||__fso104113.__c))return __fso104113;}else{var __fso104115=__fsc104114(__fsL104103);if(__fso104115&&(__fso104115.__r||__fso104115.__b||__fso104115.__c))return __fso104115;}
}
function __fsc104118(__fsL104103){
if(__fsL104103.p.type==="发券活动"||__fsL104103.p.type==="券包"||__fsL104103.p.type==="圈人发券"){var __fso104111=__fsc104110(__fsL104103);if(__fso104111&&(__fso104111.__r||__fso104111.__b||__fso104111.__c))return __fso104111;}else{var __fso104117=__fsc104116(__fsL104103);if(__fso104117&&(__fso104117.__r||__fso104117.__b||__fso104117.__c))return __fso104117;}
}
function __fsc104120(__fsL104103){
if(__fsL104103.p.type==="生日礼"){var __fso104109=__fsc104108(__fsL104103);if(__fso104109&&(__fso104109.__r||__fso104109.__b||__fso104109.__c))return __fso104109;}else{var __fso104119=__fsc104118(__fsL104103);if(__fso104119&&(__fso104119.__r||__fso104119.__b||__fso104119.__c))return __fso104119;}
}
function __fsc104122(__fsL104103){
if(__fsL104103.p.type==="充值赠送"||__fsL104103.p.type==="储值套餐"){var __fso104107=__fsc104106(__fsL104103);if(__fso104107&&(__fso104107.__r||__fso104107.__b||__fso104107.__c))return __fso104107;}else{var __fso104121=__fsc104120(__fsL104103);if(__fso104121&&(__fso104121.__r||__fso104121.__b||__fso104121.__c))return __fso104121;}
}
function __fsc104124(__fsL104103){
__fsL104103.base=__fsL104103.base;
if(__fsL104103.p.type==="会员日双倍积分"){var __fso104105=__fsc104104(__fsL104103);if(__fso104105&&(__fso104105.__r||__fso104105.__b||__fso104105.__c))return __fso104105;}else{var __fso104123=__fsc104122(__fsL104103);if(__fso104123&&(__fso104123.__r||__fso104123.__b||__fso104123.__c))return __fso104123;}
__fsL104103.extra=([]);
if(__fsL104103.p.dishName)__fsL104103.extra.push("限"+__fsL104103.p.dishName);
if(__fsL104103.p.cat)__fsL104103.extra.push("限"+__fsL104103.p.cat+"分类");
if(__fsL104103.p.channels)__fsL104103.extra.push("限"+__fsL104103.p.channels);
}
function __fsc104125(__fsL104103){
if(__fsL104103.p.timeFrom||__fsL104103.p.timeTo)__fsL104103.extra.push((__fsL104103.p.timeFrom||"00:00")+"-"+(__fsL104103.p.timeTo||"23:59"));
if(__fsL104103.p.weekdays)__fsL104103.extra.push("周"+__fsL104103.p.weekdays.split(",")
  .map(function(d){return "日一二三四五六"[+d]}).join("、"));
if(__fsL104103.p.perLimit>0)__fsL104103.extra.push("每人限"+__fsL104103.p.perLimit+"次");
if(__fsL104103.p.dailyLimit>0)__fsL104103.extra.push("每日限"+__fsL104103.p.dailyLimit+"次");
if(__fsL104103.p.quota>0)__fsL104103.extra.push("总名额"+__fsL104103.p.quota);
if(__fsL104103.p.budget>0)__fsL104103.extra.push("预算 "+__fsL104103.p.budget);
if(__fsL104103.p.stackable===false)__fsL104103.extra.push("不可叠加");
}
function __fsc104126(__fsL104103){
if(__fsL104103.p.giftPoints>0&&__fsL104103.p.type!=="会员日双倍积分"&&__fsL104103.p.type!=="开卡礼")
  __fsL104103.extra.push("赠"+__fsL104103.p.giftPoints+"积分");
return {__r:1,v:(__fsL104103.base+(__fsL104103.extra.length?"（"+__fsL104103.extra.join(" · ")+"）":""))};
}
function mpRuleText(p){var __fsL104103={__this:this,__args:arguments};__fsL104103.p=p;var __hs=[__fsc104124,__fsc104125,__fsc104126];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104103);if(__o&&__o.__r)return __o.v}}
function __fsc104128(__fsL104127){
__fsL104127.favDish=function favDish(m){var cnt={};
   S.bills.forEach(function(b){if(!memberOwnsBill(m,b)||b.voided)return;
     (b.items||[]).forEach(function(i){cnt[i.name]=(cnt[i.name]||0)+i.qty})});
   var best="",bn=0;Object.keys(cnt).forEach(function(k){
     if(cnt[k]>bn){bn=cnt[k];best=k}});
   return best?best+" x"+bn:"—"};
__fsL104127.freq=function freq(m){var n=S.bills.filter(function(b){
     return memberOwnsBill(m,b)&&!b.voided}).length;
   return n+" 单"};
}
function __fsp104164(__fsL104127){return ('<div class="mp-row"><div class="mp-main"><b>'+esc(__fsL104127.p.name)+'</b>'
     +'<div class="mp-meta"><span class="badge">'+esc(__fsL104127.p.type)+'</span>'
     +'<span class="badge">适用：'+esc(__fsL104127.p.level||"全部会员")+"</span>"
     +((__fsL104127.p.start||__fsL104127.p.end)?'<span class="badge">'+esc(__fsL104127.p.start||"即日起")+" 至 "+esc(__fsL104127.p.end||"长期")+"</span>":"")
     +(__fsL104127.p.amt?'<span class="badge">满/充 '+__fsL104127.p.amt+"</span>":"")
     +(__fsL104127.p.gift?'<span class="badge">赠/抵 '+__fsL104127.p.gift+"</span>":"")
     +(__fsL104127.p.discountRate>0&&__fsL104127.p.discountRate<10?'<span class="badge">'+__fsL104127.p.discountRate+"折</span>":"")
     +(__fsL104127.p.maxOff?'<span class="badge">最高抵 '+__fsL104127.p.maxOff+"</span>":"")
     +(__fsL104127.p.dishName?'<span class="badge">限'+esc(__fsL104127.p.dishName)+"</span>":"")
     +(__fsL104127.p.cat?'<span class="badge">限'+esc(__fsL104127.p.cat)+"</span>":"")
     +(__fsL104127.p.channels?'<span class="badge">'+esc(__fsL104127.p.channels)+"</span>":"")
     +((__fsL104127.p.timeFrom||__fsL104127.p.timeTo)?'<span class="badge">'+esc(__fsL104127.p.timeFrom||"00:00")+"-"+esc(__fsL104127.p.timeTo||"23:59")+"</span>":"")
     +(__fsL104127.p.perLimit?'<span class="badge">每人限'+__fsL104127.p.perLimit+"次</span>":"")
     +(__fsL104127.p.dailyLimit?'<span class="badge">每日限'+__fsL104127.p.dailyLimit+"次</span>":"")
     +(__fsL104127.p.quota?'<span class="badge">名额 '+(__fsL104127.p.used||0)+"/"+__fsL104127.p.quota+"</span>":"")
     +(__fsL104127.p.budget?'<span class="badge">预算 '+(__fsL104127.p.offTotal||0)+"/"+__fsL104127.p.budget+"</span>":"")
     +(__fsL104127.p.stackable===false?'<span class="badge">不可叠加</span>':"")
     +(__fsL104127.p.pointsRate>0?'<span class="badge">积分'+__fsL104127.p.pointsRate+"倍</span>":"")
     +(__fsL104127.p.giftPoints?'<span class="badge">赠'+__fsL104127.p.giftPoints+"积分</span>":"")
     +"</div>"
     +'<div class="mp-meta" style="margin-top:5px">'
     +'<span class="badge">参与 '+(__fsL104127.p.used||0)+" 次</span>"
     +'<span class="badge">抵扣/赠送合计 '+(__fsL104127.p.offTotal||0)+"</span>"
     +'<span class="badge">带动营收 ')}
function __fsp104165(__fsL104127){return (__fsL104127.p.revenue||0)}
function __fsp104163(__fsL104127){return ((__fsp104164(__fsL104127) + __fsp104165(__fsL104127)))}
function __fsp104162(__fsL104127){return ((__fsp104163(__fsL104127) + ("</span></div>")))}
function __fsp104161(__fsL104127){return ((__fsp104162(__fsL104127) + ('<div class="muted" style="margin-top:5px">')))}
function __fsp104160(__fsL104127){return ((__fsp104161(__fsL104127) + (esc(mpRuleText(__fsL104127.p)))))}
function __fsp104159(__fsL104127){return ((__fsp104160(__fsL104127) + (__fsL104127.p.desc?" · "+esc(__fsL104127.p.desc):"")))}
function __fsp104158(__fsL104127){return ((__fsp104159(__fsL104127) + ("</div></div>")))}
function __fsp104157(__fsL104127){return ((__fsp104158(__fsL104127) + ('<span class="badge ')))}
function __fsp104156(__fsL104127){return ((__fsp104157(__fsL104127) + (__fsL104127.active?"b-free":__fsL104127.p.on?"b-res":"b-gray")))}
function __fsp104155(__fsL104127){return ((__fsp104156(__fsL104127) + ('" style="font-size:13px;padding:5px 14px">')))}
function __fsp104154(__fsL104127){return ((__fsp104155(__fsL104127) + (__fsL104127.state)))}
function __fsp104153(__fsL104127){return ((__fsp104154(__fsL104127) + ("</span>")))}
function __fsp104152(__fsL104127){return ((__fsp104153(__fsL104127) + ('<button class="btn" data-act="mp-issue" data-id="')))}
function __fsp104151(__fsL104127){return ((__fsp104152(__fsL104127) + (__fsL104127.p.id)))}
function __fsp104150(__fsL104127){return ((__fsp104151(__fsL104127) + ('">')))}
function __fsp104149(__fsL104127){return ((__fsp104150(__fsL104127) + (__fsL104127.p.type==="签到有礼"?"会员签到":__fsL104127.p.type==="抽奖活动"?"大转盘抽奖"
       :["发券活动","券包","开卡礼","沉睡唤醒","圈人发券","评价有礼"]
        .indexOf(__fsL104127.p.type)>=0?"发给适用会员":"通知适用会员")))}
function __fsp104148(__fsL104127){return ((__fsp104149(__fsL104127) + ("</button>")))}
function __fsp104147(__fsL104127){return ((__fsp104148(__fsL104127) + (mktSwitchHtml(__fsL104127.p.on,"mp-toggle",__fsL104127.p.id))))}
function __fsp104146(__fsL104127){return ((__fsp104147(__fsL104127) + ('<button class="btn" data-act="mp-copy" data-id="')))}
function __fsp104145(__fsL104127){return ((__fsp104146(__fsL104127) + (__fsL104127.p.id)))}
function __fsp104144(__fsL104127){return ((__fsp104145(__fsL104127) + ('">复制活动</button>')))}
function __fsp104143(__fsL104127){return ((__fsp104144(__fsL104127) + ('<button class="btn" data-act="mp-copy-text" data-id="')))}
function __fsp104142(__fsL104127){return ((__fsp104143(__fsL104127) + (__fsL104127.p.id)))}
function __fsp104141(__fsL104127){return ((__fsp104142(__fsL104127) + ('">复制内容</button>')))}
function __fsp104140(__fsL104127){return ((__fsp104141(__fsL104127) + ('<button class="btn" data-act="mp-edit" data-id="')))}
function __fsp104139(__fsL104127){return ((__fsp104140(__fsL104127) + (__fsL104127.p.id)))}
function __fsp104138(__fsL104127){return ((__fsp104139(__fsL104127) + ('">编辑</button>')))}
function __fsp104137(__fsL104127){return ((__fsp104138(__fsL104127) + ('<button class="mini red" data-act="mp-del" data-id="')))}
function __fsp104136(__fsL104127){return ((__fsp104137(__fsL104127) + (__fsL104127.p.id)))}
function __fsc104166(__fsL104127){
__fsL104127.active=(memberPromoActive(__fsL104127.p));
__fsL104127.state=(__fsL104127.active?"已启用 · 进行中":(__fsL104127.p.on?"已启用 · 未到时间":"已关闭"));
return {__r:1,v:((__fsp104136(__fsL104127) + ('">删除</button></div>')))};
}
function __fsd104135(Lup,__this,__args,p){var __fsL104127={__up:Lup,__this:__this,__args:__args};__fsL104127.p=p;var __hs=[__fsc104166];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104127);if(__o&&__o.__r)return __o.v}}
function __fsp104134(__fsL104127){return (function (p){return __fsd104135(__fsL104127,this,arguments,p)})}
function __fsp104133(__fsL104127){return ((S.memberPromos).map(__fsp104134(__fsL104127)))}
function __fsp104132(__fsL104127){return (__fsp104133(__fsL104127).join(("")))}
function __fsp104131(__fsL104127){return (((S.memberPromos.length)?__fsp104132(__fsL104127):('<p class="muted">暂无会员活动</p>')))}
function __fsp104130(__fsL104127){return ((('<div class="card" id="memberPromos" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员活动</h3>'
  +'<span class="badge b-free">进行中 '+__fsL104127.onN+' 个</span>'
  +'<span class="muted">共 '+S.memberPromos.length+' 个</span><span class="grow"></span>'
  +bulkBtn("mpromo")+'<button class="btn pri big" data-act="mp-focus">＋ 新建会员活动</button></div>'
  +'<p class="muted"></p>') + __fsp104131(__fsL104127)))}
function __fsp104319(__fsL104127){return ('<div class="mp-form" id="mpForm">'
  +'<label class="f wide"><span>活动名</span><input id="mp-name" aria-label="活动名" placeholder="" value="'+esc(__fsL104127.ep.name||"")+'"></label>'
  +'<label class="f"><span>活动类型</span><select id="mp-type" aria-label="活动类型">'
  +MP_TYPES.map(function(t){return "<option"+(__fsL104127.ep.type===t?" selected":"")+">"+t+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>适用等级</span><select id="mp-level" aria-label="适用等级">'
  +__fsL104127.__up.lvNames.map(function(t){return "<option"+(__fsL104127.ep.level===t?" selected":"")+">"+esc(t)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>开始日期</span><input id="mp-start" aria-label="开始日期" type="date" value="'+esc(__fsL104127.ep.start||"")+'"></label>'
  +'<label class="f"><span>结束日期</span><input id="mp-end" aria-label="结束日期" type="date" value="'+esc(__fsL104127.ep.end||"")+'"></label>'
  +'<label class="f"><span>满额/充值额（元）</span><input id="mp-amt" aria-label="满额充值额" type="number" min="0" placeholder="" value="'+(__fsL104127.ep.amt||"")+'"></label>'
  +'<label class="f"><span>赠送/抵扣（元）</span><input id="mp-gift" aria-label="赠送抵扣" type="number" min="0" placeholder="" value="'+(__fsL104127.ep.gift||"")+'"></label>'
  +pickChecks("mp-wd","适用星期（不选=每天）",weekdayOpts(),__fsL104127.ep.weekdays,true)
  +pickSelect("mp-tag","指定标签（圈人）",tagPickOpts(),__fsL104127.ep.tag||"")
  +'<label class="f"><span>RFM人群（圈人）</span><select id="mp-rfm">'
  +[""].concat(MEM_SEGMENTS).map(function(t){
    return "<option"+(__fsL104127.ep.rfm===t?" selected":"")+">"+t+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>折扣率（折，如8.5）</span><input id="mp-disc" type="number" step="0.1" min="0" max="10" value="'+(__fsL104127.ep.discountRate||"")+'"></label>'
  +'<label class="f"><span>最高抵扣（元）</span><input id="mp-maxoff" type="number" min="0" value="'+(__fsL104127.ep.maxOff||"")+'"></label>'
  +'<label class="f"><span>适用菜品</span><select id="mp-dish"><option value="">全部菜品</option>'
  +(S.dishes||[]).map(function(d){return '<option value="'+d.id+'"'
    +(__fsL104127.ep.dishId===d.id?" selected":"")+">"+esc(d.name)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>适用分类</span><select id="mp-dishcat"><option value="">全部分类</option>'
  +Array.from(new Set((S.dishes||[]).map(function(d){return d.cat}).filter(Boolean)))
    .map(function(c){return "<option"+(__fsL104127.ep.cat===c?" selected":"")+">"+esc(c)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>适用渠道</span><select id="mp-channels">'
  +[["","全部渠道"],["堂食","堂食"],["外卖","外卖"],["自提","自提"],["堂食,自提","堂食+自提"],["堂食,外卖","堂食+外卖"]]
    .map(function(o){return '<option value="'+o[0]+'"'
     +((__fsL104127.ep.channels||"")===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>可用时段起</span><input id="mp-tfrom" type="time" value="'+esc(__fsL104127.ep.timeFrom||"")+'"></label>'
  +'<label class="f"><span>可用时段止</span><input id="mp-tto" type="time" value="')}
function __fsp104320(__fsL104127){return (esc(__fsL104127.ep.timeTo||""))}
function __fsp104318(__fsL104127){return ((__fsp104319(__fsL104127) + __fsp104320(__fsL104127)))}
function __fsp104317(__fsL104127){return ((__fsp104318(__fsL104127) + ('"></label>')))}
function __fsp104316(__fsL104127){return ((__fsp104317(__fsL104127) + ('<label class="f"><span>每人限次（0不限）</span><input id="mp-perlimit" type="number" min="0" value="')))}
function __fsp104321(__fsL104127){return (__fsL104127.ep.perLimit||"")}
function __fsp104315(__fsL104127){return ((__fsp104316(__fsL104127) + __fsp104321(__fsL104127)))}
function __fsp104314(__fsL104127){return ((__fsp104315(__fsL104127) + ('"></label>')))}
function __fsp104313(__fsL104127){return ((__fsp104314(__fsL104127) + ('<label class="f"><span>每日限次（0不限）</span><input id="mp-dailylimit" type="number" min="0" value="')))}
function __fsp104322(__fsL104127){return (__fsL104127.ep.dailyLimit||"")}
function __fsp104312(__fsL104127){return ((__fsp104313(__fsL104127) + __fsp104322(__fsL104127)))}
function __fsp104311(__fsL104127){return ((__fsp104312(__fsL104127) + ('"></label>')))}
function __fsp104310(__fsL104127){return ((__fsp104311(__fsL104127) + ('<label class="f"><span>活动总名额（0不限）</span><input id="mp-quota" type="number" min="0" value="')))}
function __fsp104323(__fsL104127){return (__fsL104127.ep.quota||"")}
function __fsp104309(__fsL104127){return ((__fsp104310(__fsL104127) + __fsp104323(__fsL104127)))}
function __fsp104308(__fsL104127){return ((__fsp104309(__fsL104127) + ('"></label>')))}
function __fsp104307(__fsL104127){return ((__fsp104308(__fsL104127) + ('<label class="f"><span>预算上限（元，0不限）</span><input id="mp-budget" type="number" min="0" value="')))}
function __fsp104324(__fsL104127){return (__fsL104127.ep.budget||"")}
function __fsp104306(__fsL104127){return ((__fsp104307(__fsL104127) + __fsp104324(__fsL104127)))}
function __fsp104305(__fsL104127){return ((__fsp104306(__fsL104127) + ('"></label>')))}
function __fsp104304(__fsL104127){return ((__fsp104305(__fsL104127) + ('<label class="f"><span>与其他优惠叠加</span><select id="mp-stack">')))}
function __fsp104303(__fsL104127){return ((__fsp104304(__fsL104127) + ('<option value="1"')))}
function __fsp104302(__fsL104127){return ((__fsp104303(__fsL104127) + (__fsL104127.ep.stackable===false?"":" selected")))}
function __fsp104301(__fsL104127){return ((__fsp104302(__fsL104127) + ('>可叠加</option>')))}
function __fsp104300(__fsL104127){return ((__fsp104301(__fsL104127) + ('<option value="0"')))}
function __fsp104299(__fsL104127){return ((__fsp104300(__fsL104127) + (__fsL104127.ep.stackable===false?" selected":"")))}
function __fsp104298(__fsL104127){return ((__fsp104299(__fsL104127) + ('>不可叠加</option></select></label>')))}
function __fsp104297(__fsL104127){return ((__fsp104298(__fsL104127) + ('<label class="f"><span>积分倍数（双倍积分）</span><input id="mp-ptsrate" type="number" step="0.5" min="0" value="')))}
function __fsp104325(__fsL104127){return (__fsL104127.ep.pointsRate||"")}
function __fsp104296(__fsL104127){return ((__fsp104297(__fsL104127) + __fsp104325(__fsL104127)))}
function __fsp104295(__fsL104127){return ((__fsp104296(__fsL104127) + ('"></label>')))}
function __fsp104294(__fsL104127){return ((__fsp104295(__fsL104127) + ('<label class="f"><span>赠送积分</span><input id="mp-giftpts" type="number" min="0" value="')))}
function __fsp104326(__fsL104127){return (__fsL104127.ep.giftPoints||"")}
function __fsp104293(__fsL104127){return ((__fsp104294(__fsL104127) + __fsp104326(__fsL104127)))}
function __fsp104292(__fsL104127){return ((__fsp104293(__fsL104127) + ('"></label>')))}
function __fsp104291(__fsL104127){return ((__fsp104292(__fsL104127) + ('<label class="f"><span>发券选优惠券</span><select id="mp-coupon"><option value="">按满额/抵扣发券</option>')))}
function __fsp104327(__fsL104127){return ((S.coupons||[]).map(function(c){return '<option value="'+c.id+'"'
    +(__fsL104127.ep.couponId===c.id?" selected":"")+">"+esc(c.name)+"</option>"}).join(""))}
function __fsp104290(__fsL104127){return ((__fsp104291(__fsL104127) + __fsp104327(__fsL104127)))}
function __fsp104289(__fsL104127){return ((__fsp104290(__fsL104127) + ("</select></label>")))}
function __fsp104288(__fsL104127){return ((__fsp104289(__fsL104127) + ('<label class="f"><span>每人发几张</span><input id="mp-couponqty" type="number" min="1" value="')))}
function __fsp104328(__fsL104127){return (__fsL104127.ep.couponQty||1)}
function __fsp104287(__fsL104127){return ((__fsp104288(__fsL104127) + __fsp104328(__fsL104127)))}
function __fsp104286(__fsL104127){return ((__fsp104287(__fsL104127) + ('"></label>')))}
function __fsp104329(__fsL104127){return ([1,2,3].map(function(n){var t=(__fsL104127.ep.tiers||[])[n-1]||{};
    return '<label class="f"><span>充值阶梯'+n+' 充（元）</span><input id="mp-tier'+n+'-amt" type="number" min="0" value="'+(t.amt||"")+'"></label>'
     +'<label class="f"><span>阶梯'+n+' 送（元）</span><input id="mp-tier'+n+'-gift" type="number" min="0" value="'+(t.gift||"")+'"></label>'}).join(""))}
function __fsp104285(__fsL104127){return ((__fsp104286(__fsL104127) + __fsp104329(__fsL104127)))}
function __fsp104284(__fsL104127){return ((__fsp104285(__fsL104127) + ('<label class="f"><span>生日提前天数</span><input id="mp-bbefore" type="number" min="0" value="')))}
function __fsp104330(__fsL104127){return (__fsL104127.ep.birthdayBefore||"")}
function __fsp104283(__fsL104127){return ((__fsp104284(__fsL104127) + __fsp104330(__fsL104127)))}
function __fsp104282(__fsL104127){return ((__fsp104283(__fsL104127) + ('"></label>')))}
function __fsp104281(__fsL104127){return ((__fsp104282(__fsL104127) + ('<label class="f"><span>生日延后天数</span><input id="mp-bafter" type="number" min="0" value="')))}
function __fsp104331(__fsL104127){return (__fsL104127.ep.birthdayAfter||"")}
function __fsp104280(__fsL104127){return ((__fsp104281(__fsL104127) + __fsp104331(__fsL104127)))}
function __fsp104279(__fsL104127){return ((__fsp104280(__fsL104127) + ('"></label>')))}
function __fsp104278(__fsL104127){return ((__fsp104279(__fsL104127) + ('<label class="f"><span>生日赠菜品</span><select id="mp-giftdish"><option value="">不赠菜</option>')))}
function __fsp104332(__fsL104127){return ((S.dishes||[]).map(function(d){return '<option value="'+d.id+'"'
    +(__fsL104127.ep.giftDishId===d.id?" selected":"")+">"+esc(d.name)+"</option>"}).join(""))}
function __fsp104277(__fsL104127){return ((__fsp104278(__fsL104127) + __fsp104332(__fsL104127)))}
function __fsp104276(__fsL104127){return ((__fsp104277(__fsL104127) + ("</select></label>")))}
function __fsp104275(__fsL104127){return ((__fsp104276(__fsL104127) + ('<label class="f"><span>沉睡天数（没消费）</span><input id="mp-wakedays" type="number" min="0" value="')))}
function __fsp104333(__fsL104127){return (__fsL104127.ep.wakeDays||"")}
function __fsp104274(__fsL104127){return ((__fsp104275(__fsL104127) + __fsp104333(__fsL104127)))}
function __fsp104273(__fsL104127){return ((__fsp104274(__fsL104127) + ('"></label>')))}
function __fsp104272(__fsL104127){return ((__fsp104273(__fsL104127) + ('<label class="f"><span>邀请人奖励券（元）</span><input id="mp-inviter" type="number" min="0" value="')))}
function __fsp104334(__fsL104127){return (__fsL104127.ep.inviterGift||"")}
function __fsp104271(__fsL104127){return ((__fsp104272(__fsL104127) + __fsp104334(__fsL104127)))}
function __fsp104270(__fsL104127){return ((__fsp104271(__fsL104127) + ('"></label>')))}
function __fsp104269(__fsL104127){return ((__fsp104270(__fsL104127) + ('<label class="f"><span>被邀请人首单减（元）</span><input id="mp-invitee" type="number" min="0" value="')))}
function __fsp104335(__fsL104127){return (__fsL104127.ep.inviteeGift||"")}
function __fsp104268(__fsL104127){return ((__fsp104269(__fsL104127) + __fsp104335(__fsL104127)))}
function __fsp104267(__fsL104127){return ((__fsp104268(__fsL104127) + ('"></label>')))}
function __fsp104266(__fsL104127){return ((__fsp104267(__fsL104127) + ('<label class="f"><span>开卡赠余额（元）</span><input id="mp-openbal" type="number" min="0" value="')))}
function __fsp104336(__fsL104127){return (__fsL104127.ep.openBalance||"")}
function __fsp104265(__fsL104127){return ((__fsp104266(__fsL104127) + __fsp104336(__fsL104127)))}
function __fsp104264(__fsL104127){return ((__fsp104265(__fsL104127) + ('"></label>')))}
function __fsp104263(__fsL104127){return ((__fsp104264(__fsL104127) + ('<label class="f"><span>活动周期</span><select id="mp-cycle">')))}
function __fsp104337(__fsL104127){return ([["","不周期"],["monthly","每月几号"],["weekly","每周几"],["daily","每天时段"]]
    .map(function(o){return '<option value="'+o[0]+'"'
     +((__fsL104127.ep.cycleType||"")===o[0]?" selected":"")+">"+o[1]+"</option>"}).join(""))}
function __fsp104262(__fsL104127){return ((__fsp104263(__fsL104127) + __fsp104337(__fsL104127)))}
function __fsp104261(__fsL104127){return ((__fsp104262(__fsL104127) + ("</select></label>")))}
function __fsp104260(__fsL104127){return ((__fsp104261(__fsL104127) + ('<label class="f"><span>周期日（每月几号/每周几0-6）</span><input id="mp-cycleday" type="number" min="0" max="31" value="')))}
function __fsp104259(__fsL104127){return ((__fsp104260(__fsL104127) + (__fsL104127.ep.cycleDay!=null?__fsL104127.ep.cycleDay:"")))}
function __fsp104258(__fsL104127){return ((__fsp104259(__fsL104127) + ('"></label>')))}
function __fsp104257(__fsL104127){return ((__fsp104258(__fsL104127) + ('<label class="f"><span>消费赠送条件</span><select id="mp-cond">')))}
function __fsp104338(__fsL104127){return ([["single","单次满额"],["every","每满额"],["accum","累计满额"],["count","消费次数"]]
    .map(function(o){return '<option value="'+o[0]+'"'
     +((__fsL104127.ep.condType||"single")===o[0]?" selected":"")+">"+o[1]+"</option>"}).join(""))}
function __fsp104256(__fsL104127){return ((__fsp104257(__fsL104127) + __fsp104338(__fsL104127)))}
function __fsp104255(__fsL104127){return ((__fsp104256(__fsL104127) + ("</select></label>")))}
function __fsp104254(__fsL104127){return ((__fsp104255(__fsL104127) + ('<label class="f"><span>消费次数门槛</span><input id="mp-condcount" type="number" min="0" value="')))}
function __fsp104339(__fsL104127){return (__fsL104127.ep.condCount||"")}
function __fsp104253(__fsL104127){return ((__fsp104254(__fsL104127) + __fsp104339(__fsL104127)))}
function __fsp104252(__fsL104127){return ((__fsp104253(__fsL104127) + ('"></label>')))}
function __fsp104251(__fsL104127){return ((__fsp104252(__fsL104127) + ('<label class="f"><span>赠送余额（元）</span><input id="mp-giftbal" type="number" min="0" value="')))}
function __fsp104340(__fsL104127){return (__fsL104127.ep.giftBalance||"")}
function __fsp104250(__fsL104127){return ((__fsp104251(__fsL104127) + __fsp104340(__fsL104127)))}
function __fsp104249(__fsL104127){return ((__fsp104250(__fsL104127) + ('"></label>')))}
function __fsp104248(__fsL104127){return ((__fsp104249(__fsL104127) + ('<label class="f"><span>赠送成长值</span><input id="mp-giftgrowth" type="number" min="0" value="')))}
function __fsp104341(__fsL104127){return (__fsL104127.ep.giftGrowth||"")}
function __fsp104247(__fsL104127){return ((__fsp104248(__fsL104127) + __fsp104341(__fsL104127)))}
function __fsp104246(__fsL104127){return ((__fsp104247(__fsL104127) + ('"></label>')))}
function __fsp104245(__fsL104127){return ((__fsp104246(__fsL104127) + ('<label class="f"><span>生日范围</span><select id="mp-brange">')))}
function __fsp104342(__fsL104127){return ([["day","当天"],["week","当周"],["month","当月"]]
    .map(function(o){return '<option value="'+o[0]+'"'
     +((__fsL104127.ep.birthdayRange||"day")===o[0]?" selected":"")+">"+o[1]+"</option>"}).join(""))}
function __fsp104244(__fsL104127){return ((__fsp104245(__fsL104127) + __fsp104342(__fsL104127)))}
function __fsp104243(__fsL104127){return ((__fsp104244(__fsL104127) + ("</select></label>")))}
function __fsp104242(__fsL104127){return ((__fsp104243(__fsL104127) + ('<label class="f"><span>生日提前发奖天数</span><input id="mp-baward" type="number" min="0" value="')))}
function __fsp104343(__fsL104127){return (__fsL104127.ep.birthdayAwardAhead||"")}
function __fsp104241(__fsL104127){return ((__fsp104242(__fsL104127) + __fsp104343(__fsL104127)))}
function __fsp104240(__fsL104127){return ((__fsp104241(__fsL104127) + ('"></label>')))}
function __fsp104239(__fsL104127){return ((__fsp104240(__fsL104127) + ('<label class="f"><span>签到天数门槛</span><input id="mp-signdays" type="number" min="0" value="')))}
function __fsp104344(__fsL104127){return (__fsL104127.ep.signDays||"")}
function __fsp104238(__fsL104127){return ((__fsp104239(__fsL104127) + __fsp104344(__fsL104127)))}
function __fsp104237(__fsL104127){return ((__fsp104238(__fsL104127) + ('"></label>')))}
function __fsp104236(__fsL104127){return ((__fsp104237(__fsL104127) + ('<label class="f"><span>赠菜价格（买2赠1）</span><select id="mp-giftmode">')))}
function __fsp104235(__fsL104127){return ((__fsp104236(__fsL104127) + ('<option value="low"')))}
function __fsp104234(__fsL104127){return ((__fsp104235(__fsL104127) + (__fsL104127.ep.giftPriceMode==="high"?"":" selected")))}
function __fsp104233(__fsL104127){return ((__fsp104234(__fsL104127) + ('>赠低价菜</option>')))}
function __fsp104232(__fsL104127){return ((__fsp104233(__fsL104127) + ('<option value="high"')))}
function __fsp104231(__fsL104127){return ((__fsp104232(__fsL104127) + (__fsL104127.ep.giftPriceMode==="high"?" selected":"")))}
function __fsp104230(__fsL104127){return ((__fsp104231(__fsL104127) + ('>赠高价菜</option></select></label>')))}
function __fsp104229(__fsL104127){return ((__fsp104230(__fsL104127) + ('<label class="f"><span>N件X元 件数N</span><input id="mp-nqty" type="number" min="0" value="')))}
function __fsp104345(__fsL104127){return (__fsL104127.ep.nQty||"")}
function __fsp104228(__fsL104127){return ((__fsp104229(__fsL104127) + __fsp104345(__fsL104127)))}
function __fsp104227(__fsL104127){return ((__fsp104228(__fsL104127) + ('"></label>')))}
function __fsp104226(__fsL104127){return ((__fsp104227(__fsL104127) + ('<label class="f"><span>N件X元 价格X</span><input id="mp-nprice" type="number" min="0" value="')))}
function __fsp104346(__fsL104127){return (__fsL104127.ep.nPrice||"")}
function __fsp104225(__fsL104127){return ((__fsp104226(__fsL104127) + __fsp104346(__fsL104127)))}
function __fsp104224(__fsL104127){return ((__fsp104225(__fsL104127) + ('"></label>')))}
function __fsp104223(__fsL104127){return ((__fsp104224(__fsL104127) + ('<label class="f"><span>换购价（元）</span><input id="mp-swapprice" type="number" min="0" value="')))}
function __fsp104347(__fsL104127){return (__fsL104127.ep.swapPrice||"")}
function __fsp104222(__fsL104127){return ((__fsp104223(__fsL104127) + __fsp104347(__fsL104127)))}
function __fsp104221(__fsL104127){return ((__fsp104222(__fsL104127) + ('"></label>')))}
function __fsp104220(__fsL104127){return ((__fsp104221(__fsL104127) + ('<label class="f"><span>储值免单倍数（充订单额N倍）</span><input id="mp-rcmult" type="number" min="0" step="0.5" value="')))}
function __fsp104348(__fsL104127){return (__fsL104127.ep.rechargeMultiple||"")}
function __fsp104219(__fsL104127){return ((__fsp104220(__fsL104127) + __fsp104348(__fsL104127)))}
function __fsp104218(__fsL104127){return ((__fsp104219(__fsL104127) + ('"></label>')))}
function __fsp104217(__fsL104127){return ((__fsp104218(__fsL104127) + ('<label class="f"><span>适用门店</span><select id="mp-store"><option value="全部">全部门店</option>')))}
function __fsp104349(__fsL104127){return ((S.storeAccounts||[]).map(function(x){return '<option value="'+x.id+'"'
    +(__fsL104127.ep.storeScope===x.id?" selected":"")+">"+esc(x.storeName||x.name||x.id)+"</option>"}).join(""))}
function __fsp104216(__fsL104127){return ((__fsp104217(__fsL104127) + __fsp104349(__fsL104127)))}
function __fsp104215(__fsL104127){return ((__fsp104216(__fsL104127) + ("</select></label>")))}
function __fsp104214(__fsL104127){return ((__fsp104215(__fsL104127) + ('<label class="f"><span>储值余额限制（元）</span><input id="mp-balmin" type="number" min="0" value="')))}
function __fsp104350(__fsL104127){return (__fsL104127.ep.balanceMin||"")}
function __fsp104213(__fsL104127){return ((__fsp104214(__fsL104127) + __fsp104350(__fsL104127)))}
function __fsp104212(__fsL104127){return ((__fsp104213(__fsL104127) + ('"></label>')))}
function __fsp104211(__fsL104127){return ((__fsp104212(__fsL104127) + ('<label class="f"><span>奖励范围</span><select id="mp-rewardscope">')))}
function __fsp104210(__fsL104127){return ((__fsp104211(__fsL104127) + ('<option value=""')))}
function __fsp104209(__fsL104127){return ((__fsp104210(__fsL104127) + (__fsL104127.ep.rewardScope?"":" selected")))}
function __fsp104208(__fsL104127){return ((__fsp104209(__fsL104127) + ('>整单金额</option>')))}
function __fsp104207(__fsL104127){return ((__fsp104208(__fsL104127) + ('<option value="cash"')))}
function __fsp104206(__fsL104127){return ((__fsp104207(__fsL104127) + (__fsL104127.ep.rewardScope==="cash"?" selected":"")))}
function __fsp104205(__fsL104127){return ((__fsp104206(__fsL104127) + ('>现金消费（不含券/积分抵扣）</option>')))}
function __fsp104204(__fsL104127){return ((__fsp104205(__fsL104127) + ('<option value="cashBalance"')))}
function __fsp104203(__fsL104127){return ((__fsp104204(__fsL104127) + (__fsL104127.ep.rewardScope==="cashBalance"?" selected":"")))}
function __fsp104202(__fsL104127){return ((__fsp104203(__fsL104127) + ('>现金+储值消费</option></select></label>')))}
function __fsp104201(__fsL104127){return ((__fsp104202(__fsL104127) + ('<label class="f"><span>按卡类别</span><select id="mp-cardtype">')))}
function __fsp104351(__fsL104127){return (["全部","个人卡","企业卡","家庭卡"].map(function(o){
    return "<option"+((__fsL104127.ep.cardType||"全部")===o?" selected":"")+">"+o+"</option>"}).join(""))}
function __fsp104200(__fsL104127){return ((__fsp104201(__fsL104127) + __fsp104351(__fsL104127)))}
function __fsp104199(__fsL104127){return ((__fsp104200(__fsL104127) + ("</select></label>")))}
function __fsp104198(__fsL104127){return ((__fsp104199(__fsL104127) + ('<label class="f"><span>分群客群（标签/客群名）</span><input id="mp-seg" value="')))}
function __fsp104352(__fsL104127){return (esc(__fsL104127.ep.segName||""))}
function __fsp104197(__fsL104127){return ((__fsp104198(__fsL104127) + __fsp104352(__fsL104127)))}
function __fsp104196(__fsL104127){return ((__fsp104197(__fsL104127) + ('"></label>')))}
function __fsp104195(__fsL104127){return ((__fsp104196(__fsL104127) + ('<label class="f"><span>权益包每张间隔天数</span><input id="mp-packgap" type="number" min="0" value="')))}
function __fsp104353(__fsL104127){return (__fsL104127.ep.packGapDays||"")}
function __fsp104194(__fsL104127){return ((__fsp104195(__fsL104127) + __fsp104353(__fsL104127)))}
function __fsp104193(__fsL104127){return ((__fsp104194(__fsL104127) + ('"></label>')))}
function __fsp104192(__fsL104127){return ((__fsp104193(__fsL104127) + (pickChecks("mp-prizes","抽奖奖项（最多选8个）",["免单","8折券","满100减20券","满50减10券","赠招牌菜","赠凉菜","赠饮料","100积分","谢谢参与"],__fsL104127.ep.prizes,true))))}
function __fsp104191(__fsL104127){return ((__fsp104192(__fsL104127) + ('<label class="f"><span>充值送等级</span><select id="mp-giftlevel"><option value="">不送</option>')))}
function __fsp104190(__fsL104127){return ((__fsp104191(__fsL104127) + (memberLevelsSorted().map(function(l){return "<option"
    +(__fsL104127.ep.giftLevel===l.name?" selected":"")+">"+esc(l.name)+"</option>"}).join(""))))}
function __fsp104189(__fsL104127){return ((__fsp104190(__fsL104127) + ("</select></label>")))}
function __fsp104188(__fsL104127){return ((__fsp104189(__fsL104127) + ('<label class="f"><span>送等级期限（天）</span><input id="mp-giftleveldays" type="number" min="0" value="')))}
function __fsp104354(__fsL104127){return (__fsL104127.ep.giftLevelDays||"")}
function __fsp104187(__fsL104127){return ((__fsp104188(__fsL104127) + __fsp104354(__fsL104127)))}
function __fsp104186(__fsL104127){return ((__fsp104187(__fsL104127) + ('"></label>')))}
function __fsp104185(__fsL104127){return ((__fsp104186(__fsL104127) + ('<label class="f"><span>助力返现比例（%）</span><input id="mp-cashback" type="number" min="0" value="')))}
function __fsp104355(__fsL104127){return (__fsL104127.ep.cashbackPct||"")}
function __fsp104184(__fsL104127){return ((__fsp104185(__fsL104127) + __fsp104355(__fsL104127)))}
function __fsp104183(__fsL104127){return ((__fsp104184(__fsL104127) + ('"></label>')))}
function __fsp104182(__fsL104127){return ((__fsp104183(__fsL104127) + ('<label class="f"><span>分销佣金比例（%）</span><input id="mp-commission" type="number" min="0" value="')))}
function __fsp104356(__fsL104127){return (__fsL104127.ep.commissionPct||"")}
function __fsp104181(__fsL104127){return ((__fsp104182(__fsL104127) + __fsp104356(__fsL104127)))}
function __fsp104180(__fsL104127){return ((__fsp104181(__fsL104127) + ('"></label>')))}
function __fsp104179(__fsL104127){return ((__fsp104180(__fsL104127) + ('<label class="f wide"><span>活动说明</span><input id="mp-desc" aria-label="活动说明" placeholder="" value="')))}
function __fsp104357(__fsL104127){return (esc(__fsL104127.ep.desc||""))}
function __fsp104178(__fsL104127){return ((__fsp104179(__fsL104127) + __fsp104357(__fsL104127)))}
function __fsp104177(__fsL104127){return ((__fsp104178(__fsL104127) + ('"></label>')))}
function __fsp104176(__fsL104127){return ((__fsp104177(__fsL104127) + ("</div>")))}
function __fsp104175(__fsL104127){return ((__fsp104176(__fsL104127) + ('<div class="row" style="margin-top:14px"><label class="switch"><input type="checkbox" id="mp-on"')))}
function __fsp104358(__fsL104127){return ((mpDraft&&mpDraft.on===false)?"":" checked")}
function __fsp104174(__fsL104127){return ((__fsp104175(__fsL104127) + __fsp104358(__fsL104127)))}
function __fsp104173(__fsL104127){return ((__fsp104174(__fsL104127) + ('> 启用这个活动</label><button class="btn pri big" data-act="mp-add">')))}
function __fsp104172(__fsL104127){return ((__fsp104173(__fsL104127) + (mpEditId?"保存会员活动修改":mpDraft?"保存复制的会员活动":"新建会员活动")))}
function __fsp104171(__fsL104127){return ((__fsp104172(__fsL104127) + ('</button>')))}
function __fsp104170(__fsL104127){return ((__fsp104171(__fsL104127) + (mpEditId?'<button class="btn big" data-act="mp-edit-cancel">取消编辑</button>':"")))}
function __fsc104359(__fsL104127){
__fsL104127.ep=(S.memberPromos.filter(function(x){return x.id===mpEditId})[0]||mpDraft||{});
return {__r:1,v:((__fsp104170(__fsL104127) + ('<span class="muted">保存后生效</span></div>')))};
}
function __fsd104169(Lup,__this,__args){var __fsL104127={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc104359];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104127);if(__o&&__o.__r)return __o.v}}
function __fsp104168(__fsL104127){return (function (){return __fsd104169(__fsL104127,this,arguments)})}
function __fsp104167(__fsL104127){return (__fsp104168(__fsL104127)())}
function __fsp104129(__fsL104127){return ((__fsp104130(__fsL104127) + __fsp104167(__fsL104127)))}
function __fsc104360(__fsL104127){
ensureMemberCfg();
__fsL104127.onN=(S.memberPromos.filter(memberPromoActive).length);
__fsL104127.lvNames=(["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name})));
__fsL104127.h=((__fsp104129(__fsL104127) + ('</div>')));
__fsL104127.bdays=(S.members.filter(function(m){
   var d=mpBirthdayDiff(m);return d!=null&&d>=-7&&d<=0}));
__fsL104127.expCoupons=([]);
S.members.forEach(function(m){(m.coupons||[]).forEach(function(c){
   if(!c.used&&c.expireAt){var dd=Math.round(
     (new Date(c.expireAt)-new Date(localToday()))/86400000);
    if(dd>=0&&dd<=7)__fsL104127.expCoupons.push({m:m,c:c,dd:dd})}})});
__fsL104127.expLevels=(S.members.filter(function(m){
   if(!m.levelExpireAt)return false;
   var dd=Math.round((new Date(m.levelExpireAt)-new Date(localToday()))/86400000);
   return dd>=0&&dd<=30}));
__fsL104127.wakeList=(S.members.filter(function(m){
   return memDaysSince(memBillStats(m).last||m.joinedAt)>=(S.memberRules.wakeDays||30)}));
}
function __fsc104361(__fsL104127){
__fsL104127.hv=(S.members.slice().sort(function(a,b){
   return (b.totalSpent||0)-(a.totalSpent||0)}).slice(0,5));
__fsL104127.h+='<div class="card" id="memberHelper" style="margin-top:16px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">业务小能手</h3>'
  +'<span class="badge b-gray">企业微信未授权</span></div>'
  +'<div class="mp-meta" style="margin-top:10px">'
  +'<span class="badge">7天内生日 '+__fsL104127.bdays.length+" 人</span>"
  +'<span class="badge">7天内券到期 '+__fsL104127.expCoupons.length+" 张</span>"
  +'<span class="badge">30天内等级到期 '+__fsL104127.expLevels.length+" 人</span>"
  +'<span class="badge">到店提醒（沉睡） '+__fsL104127.wakeList.length+" 人</span>"
  +'<span class="badge">权益卡到期提醒 '
  +S.members.reduce(function(n,m){return n+(m.cards||[]).filter(function(c){
     if(!c.expireAt||c.status==="已退款")return false;
     var dd=Math.round((new Date(c.expireAt)-new Date(localToday()))/86400000);
     return dd>=0&&dd<=(c.remindDays!=null?c.remindDays:7)}).length},0)
  +" 张</span></div>"
  +__fsL104127.bdays.slice(0,10).map(function(m){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(m.name)
     +'</b><div class="muted">生日 '+esc(String(m.birthday).slice(-5))
     +" · "+esc(maskPhone(m.phone||""))+"</div></div>"
     +'<span class="badge b-free">生日提醒</span></div>'}).join("")
  +__fsL104127.expCoupons.slice(0,10).map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.m.name)
     +'</b><div class="muted">「'+esc(x.c.name)+"」"+x.dd+"天后到期</div></div>"
     +'<span class="badge b-res">券到期</span></div>'}).join("")
  +__fsL104127.expLevels.slice(0,10).map(function(m){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(m.name)
     +'</b><div class="muted">'+esc(m.level)+"等级 "+esc(m.levelExpireAt)
     +"到期</div></div>"
     +'<span class="badge b-res">会员到期</span></div>'}).join("")
  +'<h3 style="margin:16px 0 8px;font-size:17px">高价值会员洞察</h3>'
  +__fsL104127.hv.map(function(m){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(m.name)
     +'</b><div class="muted">累计消费 '+(m.totalSpent||0)
     +" · 消费 "+__fsL104127.freq(m)+" · 常吃 "+esc(__fsL104127.favDish(m))
     +" · 成长值 "+(m.growth||0)+"</div></div>"
     +'<span class="badge">'+esc(m.level)+"</span></div>"}).join("")
  +"</div>";
return {__r:1,v:(__fsL104127.h)};
}
function memberPromosHtml(){var __fsL104127={__this:this,__args:arguments};var __hs=[__fsc104128,__fsc104360,__fsc104361];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104127);if(__o&&__o.__r)return __o.v}}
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
function __fsc104363(__fsL104362){
__fsL104362.inLv=function inLv(m){return !__fsL104362.lvOn||(m&&m.level===memRepLevel)};
__fsL104362.ledSum=function ledSum(type,f){return __fsL104362.led.filter(function(x){return x.type===type})
  .reduce(function(s,x){return s+f(x)},0)};
__fsL104362.mdOf=function mdOf(m){return (m.birthday||"").slice(5)};
__fsL104362.daysToBirth=function daysToBirth(m){
  if(!m.birthday)return 999;
  var md=m.birthday.slice(5),y=+__fsL104362.todayStr.slice(0,4);
  var d1=new Date(y+"-"+md+"T00:00:00");
  if(d1.getTime()<__fsL104362.nowMs)d1=new Date((y+1)+"-"+md+"T00:00:00");
  return Math.round((d1.getTime()-__fsL104362.nowMs)/86400000)};
}
function __fsc104364(__fsL104362){
ensureMemberCfg();
__fsL104362.from=(memRepFrom());__fsL104362.todayStr=(localToday());
__fsL104362.lvOn=(memRepLevel!=="全部");
__fsL104362.ms=(S.members.filter(function(m){return !__fsL104362.lvOn||m.level===memRepLevel}));
__fsL104362.byId=({});__fsL104362.byPhone=({});
S.members.forEach(function(m){__fsL104362.byId[m.id]=m;__fsL104362.byPhone[m.phone]=m});
__fsL104362.led=(allMemberLedger().filter(function(x){
  return String(x.time||"").slice(0,10)>=__fsL104362.from&&__fsL104362.inLv(__fsL104362.byId[x.memberId]||__fsL104362.byPhone[x.phone])}));
__fsL104362.rechargeN=(__fsL104362.led.filter(function(x){return x.type==="储值"}).length);
__fsL104362.rechargeAmt=(__fsL104362.ledSum("储值",function(x){return x.amount||0}));
__fsL104362.giftAmt=(__fsL104362.ledSum("储值赠送",function(x){return x.amount||0}));
__fsL104362.balSpend=(-__fsL104362.ledSum("储值消费",function(x){return x.amount||0}));
__fsL104362.balAdj=(__fsL104362.ledSum("储值调整",function(x){return x.amount||0}));
__fsL104362.balTotal=(__fsL104362.ms.reduce(function(s,m){return s+(m.balance||0)},0));
__fsL104362.giftBal=(__fsL104362.ms.reduce(function(s,m){return s+(m.giftBalance||0)},0));
__fsL104362.balPeople=(__fsL104362.ms.filter(function(m){return (m.balance||0)>0}).length);
}
function __fsc104365(__fsL104362){
__fsL104362.bills=(S.bills.filter(function(b){
  return !b.voided&&billBizDate(b)>=__fsL104362.from&&b.memberPhone&&__fsL104362.inLv(__fsL104362.byPhone[b.memberPhone])}));
__fsL104362.allBills=(S.bills.filter(function(b){return !b.voided&&billBizDate(b)>=__fsL104362.from}));
__fsL104362.spendAmt=(__fsL104362.bills.reduce(function(s,b){return s+(b.paid||0)},0));
__fsL104362.allAmt=(__fsL104362.allBills.reduce(function(s,b){return s+(b.paid||0)},0));
__fsL104362.spendMap=({});
__fsL104362.bills.forEach(function(b){
  if(!__fsL104362.spendMap[b.memberPhone])__fsL104362.spendMap[b.memberPhone]={name:b.memberName||"会员",phone:b.memberPhone,n:0,amt:0};
  __fsL104362.spendMap[b.memberPhone].n++;__fsL104362.spendMap[b.memberPhone].amt+=b.paid||0});
__fsL104362.spenders=(Object.keys(__fsL104362.spendMap).map(function(k){return __fsL104362.spendMap[k]})
  .sort(function(a,b){return b.amt-a.amt}));
__fsL104362.repeatN=(__fsL104362.spenders.filter(function(x){return x.n>=2}).length);
__fsL104362.ptsIn=(__fsL104362.led.filter(function(x){return (x.points||0)>0})
  .reduce(function(s,x){return s+x.points},0));
__fsL104362.ptsOut=(-__fsL104362.led.filter(function(x){return (x.points||0)<0})
  .reduce(function(s,x){return s+x.points},0));
__fsL104362.ptsExchange=(-__fsL104362.ledSum("积分兑换",function(x){return x.points||0}));
}
function __fsc104366(__fsL104362){
__fsL104362.ptsDeduct=(-__fsL104362.ledSum("积分抵扣",function(x){return x.points||0}));
__fsL104362.ptsTotal=(__fsL104362.ms.reduce(function(s,m){return s+(m.points||0)},0));
__fsL104362.ptsPeople=(__fsL104362.ms.filter(function(m){return (m.points||0)>0}).length);
__fsL104362.levels=(memberLevelsSorted().map(function(l){
  var lm=S.members.filter(function(m){return m.level===l.name});
  var spent=lm.reduce(function(s,m){return s+(m.totalSpent||0)},0);
  return{name:l.name,n:lm.length,
   pct:S.members.length?lm.length/S.members.length*100:0,
   spent:spent,avg:lm.length?spent/lm.length:0,
   bal:lm.reduce(function(s,m){return s+(m.balance||0)},0),
   cardFee:lm.reduce(function(s,m){return s+(m.cardFee||0)},0)}}));
__fsL104362.cardFeeN=(__fsL104362.led.filter(function(x){return x.type==="开卡费"}).length);
__fsL104362.cardFeeAmt=(__fsL104362.ledSum("开卡费",function(x){return x.amount||0}));
__fsL104362.upgradeN=(__fsL104362.led.filter(function(x){return x.type==="升级"}).length);
__fsL104362.newN=(__fsL104362.ms.filter(function(m){return (m.joinedAt||"")>=__fsL104362.from}).length);
__fsL104362.month=(__fsL104362.todayStr.slice(0,7));__fsL104362.md=(__fsL104362.todayStr.slice(5));
__fsL104362.birthMonth=(__fsL104362.ms.filter(function(m){return (m.birthday||"").slice(5,7)===__fsL104362.month.slice(5)})
  .sort(function(a,b){return __fsL104362.mdOf(a)<__fsL104362.mdOf(b)?-1:1}));
__fsL104362.nowMs=(new Date(__fsL104362.todayStr+"T00:00:00").getTime());
__fsL104362.in30=(__fsL104362.ms.filter(function(m){return __fsL104362.daysToBirth(m)<=30})
  .sort(function(a,b){return __fsL104362.daysToBirth(a)-__fsL104362.daysToBirth(b)}));
__fsL104362.lastBill=({});
}
function __fsc104367(__fsL104362){
S.bills.forEach(function(b){
  if(b.memberPhone&&!b.voided&&(!__fsL104362.lastBill[b.memberPhone]||b.date>__fsL104362.lastBill[b.memberPhone]))
   __fsL104362.lastBill[b.memberPhone]=b.date});
__fsL104362.churn=(__fsL104362.ms.map(function(m){
  var last=m.lastVisit||__fsL104362.lastBill[m.phone]||m.joinedAt||"";
  var days=last?Math.floor((__fsL104362.nowMs-new Date(last+"T00:00:00").getTime())/86400000):9999;
  return{m:m,last:last,days:days,never:!(m.totalSpent>0)&&!__fsL104362.lastBill[m.phone]}})
  .sort(function(a,b){return b.days-a.days}));
return {__r:1,v:({from:__fsL104362.from,label:memRepLabel(),level:memRepLevel,ms:__fsL104362.ms,led:__fsL104362.led,
  rechargeN:__fsL104362.rechargeN,rechargeAmt:__fsL104362.rechargeAmt,giftAmt:__fsL104362.giftAmt,balSpend:__fsL104362.balSpend,
  balAdj:__fsL104362.balAdj,balTotal:__fsL104362.balTotal,giftBal:__fsL104362.giftBal,balPeople:__fsL104362.balPeople,
  bills:__fsL104362.bills,spendAmt:__fsL104362.spendAmt,allAmt:__fsL104362.allAmt,spenders:__fsL104362.spenders,repeatN:__fsL104362.repeatN,
  ptsIn:__fsL104362.ptsIn,ptsOut:__fsL104362.ptsOut,ptsExchange:__fsL104362.ptsExchange,ptsDeduct:__fsL104362.ptsDeduct,
  ptsTotal:__fsL104362.ptsTotal,ptsPeople:__fsL104362.ptsPeople,levels:__fsL104362.levels,upgradeN:__fsL104362.upgradeN,newN:__fsL104362.newN,
  cardFeeN:__fsL104362.cardFeeN,cardFeeAmt:__fsL104362.cardFeeAmt,
  birthMonth:__fsL104362.birthMonth,in30:__fsL104362.in30,churn:__fsL104362.churn,
  churn30:__fsL104362.churn.filter(function(x){return x.days>=30}).length,
  churn60:__fsL104362.churn.filter(function(x){return x.days>=60}).length,
  churn90:__fsL104362.churn.filter(function(x){return x.days>=90}).length,
  neverN:__fsL104362.churn.filter(function(x){return x.never}).length,
  unused:__fsL104362.ms.reduce(function(s,m){
   return s+(m.coupons||[]).filter(function(c){return !c.used}).length},0)})};
}
function memberReportData(){var __fsL104362={__this:this,__args:arguments};var __hs=[__fsc104363,__fsc104364,__fsc104365,__fsc104366,__fsc104367];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104362);if(__o&&__o.__r)return __o.v}}
function __fsc104369(__fsL104368){
__fsL104368.kpi=function kpi(l,v,s){return '<div class="card"><div class="l">'+l+'</div><div class="v">'+v
  +'</div><div class="s">'+s+"</div></div>"};
__fsL104368.sec=function sec(t){return '<h3 style="margin:24px 0 8px">'+t+"</h3>"};
}
function __fsp104371(__fsL104368){return ('<div class="card" id="memberReport" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员报表</h3>'
  +'<span class="muted">'+__fsL104368.d.label+(__fsL104368.d.level!=="全部"?" · "+esc(__fsL104368.d.level):"")+'</span>'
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
  +__fsL104368.kpi("会员人数",__fsL104368.d.ms.length+" 人",__fsL104368.d.label+"新增 "+__fsL104368.d.newN+" 人 · 升级 "+__fsL104368.d.upgradeN+" 人")
  +__fsL104368.kpi("储值余额合计",money(__fsL104368.d.balTotal),"其中赠送 "+money(__fsL104368.d.giftBal)+" · "+__fsL104368.d.balPeople+" 人有余额")
  +__fsL104368.kpi(__fsL104368.d.label+"储值到账",money(__fsL104368.d.rechargeAmt+__fsL104368.d.giftAmt),
   "充值 "+__fsL104368.d.rechargeN+" 笔 "+money(__fsL104368.d.rechargeAmt)+" · 赠送 "+money(__fsL104368.d.giftAmt))
  +__fsL104368.kpi(__fsL104368.d.label+"会员消费",money(__fsL104368.d.spendAmt),
   __fsL104368.d.bills.length+" 单 · 占全部营业额 "+(__fsL104368.d.allAmt?(__fsL104368.d.spendAmt/__fsL104368.d.allAmt*100).toFixed(1):0)+"%")
  +__fsL104368.kpi("积分余额合计",__fsL104368.d.ptsTotal+" 分",__fsL104368.d.ptsPeople+" 人有积分 · 未用券 "+__fsL104368.d.unused+" 张")
  +__fsL104368.kpi(__fsL104368.d.label+"开卡费",money(__fsL104368.d.cardFeeAmt),"开卡 "+__fsL104368.d.cardFeeN+" 笔")
  +__fsL104368.kpi("流失预警",__fsL104368.d.churn30+" 人","30天未到店 · 60天 "+__fsL104368.d.churn60+" 人 · 90天 "+__fsL104368.d.churn90+" 人")
  +"</div>"
  +__fsL104368.sec("储值报表 · "+__fsL104368.d.label)
  +'<div class="info-grid">'
  +[["充值笔数",__fsL104368.d.rechargeN+" 笔"],["充值金额",money(__fsL104368.d.rechargeAmt)],
    ["赠送金额",money(__fsL104368.d.giftAmt)],["储值消费",money(__fsL104368.d.balSpend)],
    ["储值调整净额",money(__fsL104368.d.balAdj)],["期末余额合计",money(__fsL104368.d.balTotal)],
    ["赠送余额",money(__fsL104368.d.giftBal)],["有余额人数",__fsL104368.d.balPeople+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +__fsL104368.sec("消费报表 · "+__fsL104368.d.label)
  +'<div class="info-grid">'
  +[["会员订单",__fsL104368.d.bills.length+" 单"],["会员消费额",money(__fsL104368.d.spendAmt)],
    ["客单价",__fsL104368.d.bills.length?money(__fsL104368.d.spendAmt/__fsL104368.d.bills.length):"—"],
    ["消费会员",__fsL104368.d.spenders.length+" 人"],
    ["复购会员（2单以上）",__fsL104368.d.repeatN+" 人"],
    ["复购率",__fsL104368.d.spenders.length?(__fsL104368.d.repeatN/__fsL104368.d.spenders.length*100).toFixed(0)+"%":"—"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +(__fsL104368.d.spenders.length?'<table style="margin-top:10px"><tr><th>消费排行</th><th>手机号</th><th>订单</th><th>消费额</th></tr>'
   +__fsL104368.d.spenders.slice(0,10).map(function(x,i){
     return "<tr><td><b>"+(i+1)+". "+esc(x.name)+"</b></td><td class=\"rep-phone\">"+esc(x.phone||"")
      +"</td><td>"+x.n+' 单</td><td class="money">'+money(x.amt)+"</td></tr>"}).join("")
   +"</table>":'<p class="muted">'+__fsL104368.d.label+'暂无会员消费</p>')
  +__fsL104368.sec("积分报表 · "+__fsL104368.d.label)
  +'<div class="info-grid">'
  +[["发放积分",__fsL104368.d.ptsIn+" 分"],["消耗积分",__fsL104368.d.ptsOut+" 分"],
    ["其中积分兑换",__fsL104368.d.ptsExchange+" 分"],["其中积分抵扣",__fsL104368.d.ptsDeduct+" 分"],
    ["净增积分",(__fsL104368.d.ptsIn-__fsL104368.d.ptsOut)+" 分"],["积分余额合计",__fsL104368.d.ptsTotal+" 分"],
    ["有积分人数",__fsL104368.d.ptsPeople+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +__fsL104368.sec("等级报表")
  +'<table><tr><th>等级</th><th>人数</th><th>占比</th><th>累计消费</th><th>人均累计</th><th>储值余额</th><th>开卡费</th></tr>'
  +__fsL104368.d.levels.map(function(l){
    return "<tr><td><b>"+esc(l.name)+"</b></td><td>"+l.n+" 人</td><td>"
     +l.pct.toFixed(1)+'%</td><td class="money">'+money(l.spent)
     +'</td><td class="money">'+money(l.avg)+'</td><td class="money">'
     +money(l.bal)+'</td><td class="money">'+money(l.cardFee||0)+"</td></tr>"}).join("")
  +"</table>"
  +'<p class="muted">'+__fsL104368.d.label+"升级 "+__fsL104368.d.upgradeN+" 人 · 新增会员 "+__fsL104368.d.newN+" 人</p>"
  +__fsL104368.sec("生日报表")
  +'<p>本月生日 <b>'+__fsL104368.d.birthMonth.length+'</b> 人 · 未来30天生日 <b>'+__fsL104368.d.in30.length+"</b> 人</p>"
  +(__fsL104368.d.in30.length?'<table><tr><th>会员</th><th>生日</th><th>等级</th><th>余额</th><th>积分</th></tr>'
   +__fsL104368.d.in30.slice(0,15).map(function(m){
     return "<tr><td><b>"+esc(m.name)+"</b></td><td>"+esc((m.birthday||"").slice(5))
      +"</td><td>"+esc(m.level)+'</td><td class="money">'+money(m.balance||0)
      +"</td><td>"+(m.points||0)+" 分</td></tr>"}).join("")+"</table>"
   :'<p class="muted">未来30天暂无会员生日</p>')
  +__fsL104368.sec("流失报表")
  +'<div class="info-grid">'
  +[["30天未到店",__fsL104368.d.churn30+" 人"],["60天未到店",__fsL104368.d.churn60+" 人"],
    ["90天未到店",__fsL104368.d.churn90+" 人"],["从未消费",__fsL104368.d.neverN+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +(__fsL104368.d.churn30?'<table style="margin-top:10px"><tr><th>会员</th><th>等级</th><th>上次到店</th><th>未到店</th><th>累计消费</th><th>余额</th></tr>'
   +__fsL104368.d.churn.filter(function(x){return x.days>=30}).slice(0,15).map(function(x){
     return "<tr><td><b>"+esc(x.m.name)+"</b></td><td>"+esc(x.m.level)+"</td><td>"
      +esc(x.last||"—")+"</td><td>"+x.days+' 天</td><td class="money">'
      +money(x.m.totalSpent||0)+'</td><td class="money">'+money(x.m.balance||0)
      +"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无30天未到店的会员</p>')
  +__fsL104368.sec("最近会员流水 · "+__fsL104368.d.label))}
function __fsp104372(__fsL104368){return (__fsL104368.d.led.length?__fsL104368.d.led.slice(0,15).map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.type)+" · "+esc(x.name)
      +"</b><div class=\"muted\">"+esc(x.time)+(x.note?" · "+esc(x.note):"")
      +"</div></div>"
      +((x.amount||0)?'<span class="money">'+((x.amount>0)?"+":"")+money(x.amount)+"</span>":"")
      +((x.points||0)?'<span class="badge b-res">'+((x.points>0)?"+":"")+x.points+" 分</span>":"")
      +"</div>"}).join("")
   :'<p class="muted">'+__fsL104368.d.label+"暂无会员流水</p>")}
function __fsp104370(__fsL104368){return ((__fsp104371(__fsL104368) + __fsp104372(__fsL104368)))}
function __fsc104373(__fsL104368){
__fsL104368.d=(memberReportData());
__fsL104368.h=((__fsp104370(__fsL104368) + ("</div>")));
return {__r:1,v:(__fsL104368.h)};
}
function memberReportHtml(){var __fsL104368={__this:this,__args:arguments};var __hs=[__fsc104369,__fsc104373];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104368);if(__o&&__o.__r)return __o.v}}
function mpGroups(){ensureMemberCfg();if(!Array.isArray(S.memberRules.priceGroups))S.memberRules.priceGroups=[];return S.memberRules.priceGroups}
function mpGroupOf(m){if(!m||!m.mpGroupId)return null;return mpGroups().filter(function(g){return g.id===m.mpGroupId})[0]||null}
/* split-gpt: mpDishPrice 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function mpGroupOptions(sel){return '<option value="">不分组（逐道会员价）</option>'+mpGroups().map(function(g){
 return '<option value="'+esc(g.id)+'"'+(g.id===sel?" selected":"")+">"+esc(g.name)+" "+g.rate+"折</option>"}).join("")}
function mpgSelCount(){var n=document.querySelectorAll(".mpg-dish:checked").length;
 var c=document.getElementById("mpg-sel-count");if(c)c.textContent="已选 "+n+"/"+document.querySelectorAll(".mpg-dish").length+" 道"}
/* split-gpt: mpgDishFilter 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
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
