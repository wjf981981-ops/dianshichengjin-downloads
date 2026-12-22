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
