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
