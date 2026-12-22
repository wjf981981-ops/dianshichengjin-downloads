 /* 券包/权益包/积分集点兑券/买券/抢券/团购/膨胀/群发/核销记录 */
 if(!S.mktExtra)S.mktExtra={};
 var mx=S.mktExtra;
 var tplOpts=function(sel){return S.coupons.filter(function(c){return c.on}).map(function(c){
  return '<option value="'+c.id+'"'+(sel===c.id?" selected":"")+'>'+esc(c.type)+" · "+esc(c.name)+"</option>"}).join("")};
 var memOpts=function(){return S.members.map(function(m){
  return '<option value="'+m.id+'">'+esc(m.name)+" "+esc(maskPhone(m.phone||""))+"（积分"+(m.points||0)+"）</option>"}).join("")};
 h+='<div class="card" id="mktCouponOps"><h3>券包 · 会员权益包</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>券包名</span><input id="pack-name" value="'+esc(mx.packName||"会员权益包")+'"></label>'
  +'<label class="f"><span>包内券1</span><select id="pack-c1">'+tplOpts(mx.packC1)+"</select></label>"
  +'<label class="f"><span>包内券2</span><select id="pack-c2"><option value="">无</option>'+tplOpts(mx.packC2)+"</select></label>"
  +'<label class="f"><span>包内券3</span><select id="pack-c3"><option value="">无</option>'+tplOpts(mx.packC3)+"</select></label>"
  +'<label class="f"><span>发给会员</span><select id="pack-member"><option value="all">全部会员</option>'+memOpts()+"</select></label>"
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-pack-issue">整包发放</button></div>'
  +'<h3 style="margin-top:22px">积分兑券 · 集点兑券 · 付费买券 · 限时抢券</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>会员</span><select id="ex-member">'+memOpts()+"</select></label>"
  +'<label class="f"><span>兑换券</span><select id="ex-coupon">'+tplOpts(mx.exCoupon)+"</select></label>"
  +'<label class="f"><span>所需积分</span><input id="ex-points" type="number" value="'+(mx.exPoints||500)+'"></label>'
  +'<label class="f"><span>所需集点</span><input id="ex-stamps" type="number" value="'+(mx.exStamps||8)+'"></label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">'
  +'<button class="btn" data-act="coupon-points-exchange">积分兑券</button>'
  +'<button class="btn" data-act="coupon-stamp-exchange">集点兑券</button>'
  +'<button class="btn" data-act="coupon-buy">付费买券</button>'
  +'<button class="btn" data-act="coupon-grab">限时抢券</button></div>'
  +'<h3 style="margin-top:22px">团购活动</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>团购券</span><select id="gb-coupon">'+tplOpts(mx.gbCoupon)+"</select></label>"
  +'<label class="f"><span>售价（实收）</span><input id="gb-price" type="number" value="'+(mx.gbPrice||79)+'"></label>'
  +'<label class="f"><span>面额（抵扣）</span><input id="gb-face" type="number" value="'+(mx.gbFace||100)+'"></label>'
  +'<label class="f"><span>购买会员</span><select id="gb-member">'+memOpts()+"</select></label>"
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="groupbuy-sell">售卖团购券</button>'
  +'<span class="badge">累计实收 '+money(mx.gbRevenue||0)+'</span>'
  +'<span class="badge">累计优惠 '+money(mx.gbOff||0)+'</span>'
  +'<span class="badge">已售 '+(mx.gbSold||0)+' 张</span></div>'
  +'<h3 style="margin-top:22px">膨胀大礼包</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>基础券</span><select id="inflate-coupon">'+tplOpts(mx.inflateCoupon)+"</select></label>"
  +'<label class="f"><span>每助力1人膨胀（元）</span><input id="inflate-step" type="number" value="'+(mx.inflateStep||5)+'"></label>'
  +'<label class="f"><span>最高膨胀到（元）</span><input id="inflate-max" type="number" value="'+(mx.inflateMax||50)+'"></label>'
  +'<label class="f"><span>领取会员</span><select id="inflate-member">'+memOpts()+"</select></label>"
  +'<label class="f"><span>已助力人数</span><input id="inflate-helpers" type="number" value="0"></label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-inflate">按助力发膨胀券</button></div>'
  +'<h3 style="margin-top:22px">群发礼品</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>礼品券</span><select id="gift-coupon">'+tplOpts(mx.giftCoupon)+"</select></label>"
  +'<label class="f"><span>群发人群</span><select id="gift-audience"><option value="all">全部会员</option>'
  +memberLevelsSorted().map(function(l){return '<option value="level:'+esc(l.name)+'">'+esc(l.name)+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-gift-blast">群发礼品券</button></div>'
  +'<h3 style="margin-top:22px">限时领券 · 累计赠券 · 低价换购 · 自动加菜</h3>'
  +'<div class="mp-form">'
  +pickChecks("mx-claim-wd","限时领券星期",weekdayOpts(),mx.claimWd||"2",true)
  +'<label class="f"><span>限时领券每日限量</span><input id="mx-claim-limit" type="number" value="'+(mx.claimLimit||90)+'"></label>'
  +'<label class="f"><span>累计消费满（元）赠券</span><input id="mx-acc-th" type="number" value="'+(mx.accTh||1000)+'"></label>'
  +'<label class="f"><span>累计赠券</span><select id="mx-acc-coupon">'+tplOpts(mx.accCoupon)+"</select></label>"
  +'<label class="f"><span>低价换购菜品</span><select id="mx-swap-dish"><option value="">未设置</option>'
  +S.dishes.map(function(d){return '<option value="'+d.id+'"'+(mx.swapDish===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>换购价（元）</span><input id="mx-swap-price" type="number" value="'+(mx.swapPrice||9.9)+'"></label>'
  +'<label class="f"><span>满额可换购（元）</span><input id="mx-swap-th" type="number" value="'+(mx.swapTh||100)+'"></label>'
  +'<label class="f"><span>自动加菜</span><select id="mx-auto-dish"><option value="">未设置</option>'
  +S.dishes.map(function(d){return '<option value="'+d.id+'"'+(mx.autoDish===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>自动加菜方式</span><select id="mx-auto-mode">'
  +["按人数","按桌台"].map(function(x){return '<option'+(mx.autoMode===x?" selected":"")+">"+x+"</option>"}).join("")+"</select></label>"
  +"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="mx-auto-reducible"'+(mx.autoReducible?" checked":"")+'> 自动加菜可减</label>'
  +'<label class="switch"><input type="checkbox" id="mx-best-coupon"'+(mx.bestCoupon!==false?" checked":"")+'> 支付自动最优核销优惠券</label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="mkt-extra-save">保存</button></div>'
  +'<h3 style="margin-top:22px">平台商家券核销</h3>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +["美团","大众点评","抖音","快手","微信","支付宝","小红书","视频号"].map(function(x){
    return '<span class="badge b-gray">'+x+'商家券 · 未授权</span>'}).join("")
  +"</div></div>";
 /* 核销记录/过期提醒/转赠 */
 var useLog=S.couponUseLog||[];
 var expiring=[];
 S.members.forEach(function(m){(m.coupons||[]).forEach(function(c){
  if(c.used||!c.expireAt)return;
  var days=Math.round((new Date(c.expireAt)-new Date(localToday()))/86400000);
  if(days>=0&&days<=(c.expireRemindDays||3))
   expiring.push({m:m,c:c,days:days})})});
 h+='<div class="card" id="mktCouponLog"><div class="row"><h3 style="margin:0">优惠券核销记录</h3>'
  +'<span class="grow"></span><button class="btn" data-act="coupon-log-export">导出核销记录 CSV</button></div>'
  +(useLog.length?useLog.slice(0,30).map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b>"
      +'<div class="mp-meta"><span class="badge">'+esc(x.type||"")+"</span>"
      +'<span class="badge">'+esc(x.member)+" "+esc(maskPhone(x.phone||""))+"</span>"
      +'<span class="badge">抵 '+money(x.amount)+"</span>"
      +'<span class="badge">'+esc(x.billId||"")+"</span>"
      +'<span class="badge">'+esc(x.time)+"</span></div></div></div>"}).join("")
    :'<p class="muted">暂无核销记录</p>')
  +'<h3 style="margin-top:22px">过期提醒</h3>'
  +(expiring.length?expiring.map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.c.name)+"</b>"
      +'<div class="mp-meta"><span class="badge">'+esc(x.m.name)+" "+esc(maskPhone(x.m.phone||""))+"</span>"
      +'<span class="badge">'+x.days+"天后过期（"+esc(x.c.expireAt)+"）</span></div></div></div>"}).join("")
    :'<p class="muted">暂无临期券</p>')
  +'<div class="row" style="margin-top:12px"><button class="btn" data-act="coupon-expire-sms">短信提醒临期券</button></div>'
  +'<h3 style="margin-top:22px">券转赠</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>转出券</span><select id="transfer-coupon">'
  +S.members.map(function(m){return (m.coupons||[]).filter(function(c){return !c.used&&c.transferable})
     .map(function(c){return '<option value="'+m.id+"|"+c.id+'">'+esc(m.name)+" · "+esc(c.name)+"</option>"}).join("")}).join("")
  +"</select></label>"
  +'<label class="f"><span>接收会员手机号</span><input id="transfer-phone" placeholder=""></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-transfer">转赠</button></div>'
  +"</div>";
 if(!S.mktExtra)S.mktExtra={};
 var wx=S.mktExtra;
 h+='<div class="card" id="mktWecom"><div class="row"><h3 style="margin:0">企微运营</h3>'
  +'<span class="badge b-gray">企业微信未授权</span></div>'
  +'<div class="mp-form" style="margin-top:12px">'
  +'<label class="f"><span>企业ID</span><input id="wecom-corp" value="'+esc(wx.wecomCorp||"")+'"></label>'
  +'<label class="f"><span>应用ID</span><input id="wecom-agent" value="'+esc(wx.wecomAgent||"")+'"></label>'
  +'<label class="f"><span>客户群名称</span><input id="wecom-group" value="'+esc(wx.wecomGroup||"")+'"></label>'
  +"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="wecom-welcome"'+(wx.wecomWelcome?" checked":"")+'> 入群欢迎语</label>'
  +'<label class="switch"><input type="checkbox" id="wecom-tag"'+(wx.wecomTag?" checked":"")+'> 消费自动打标签</label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="wecom-save">保存企微设置</button></div>'
  +'<h3 style="margin-top:22px">短信营销</h3>'
  +'<div class="mp-form">'
  +'<label class="f wide"><span>短信内容</span><input id="smsm-text" value="'+esc(wx.smsText||"")+'" placeholder=""></label>'
  +'<label class="f"><span>发送人群</span><select id="smsm-aud"><option value="all">全部会员</option>'
  +memberLevelsSorted().map(function(l){return '<option value="level:'+esc(l.name)+'">'+esc(l.name)+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="sms-marketing-send">群发短信</button>'
  +'<span class="badge b-gray">短信通道未接通</span></div>'
  +'<h3 style="margin-top:22px">评价管理</h3>'
  +((S.reviews||[]).length?(S.reviews||[]).slice(0,20).map(function(r){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(r.platform||"")+" · "
      +esc(r.name||"")+" "+"★".repeat(r.stars||5)+"</b>"
      +'<div class="mp-meta"><span>'+esc(r.text||"")+"</span>"
      +(r.reply?'<span class="badge">已回复：'+esc(r.reply)+"</span>":"")+"</div></div>"
      +'<input id="rv-reply-'+r.id+'" placeholder="回复内容" style="width:180px">'
      +'<button class="btn" data-act="review-reply" data-id="'+r.id+'">回复</button></div>'}).join("")
    :'<p class="muted">暂无评价</p>')
  +'<div class="mp-form" style="margin-top:12px">'
  +'<label class="f"><span>平台</span><select id="rv2-platform">'
  +["美团","大众点评","抖音","小红书"].map(function(x){return "<option>"+x+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>评价人</span><input id="rv2-name"></label>'
  +'<label class="f"><span>星级</span><input id="rv2-stars" type="number" value="5" min="1" max="5"></label>'
  +'<label class="f wide"><span>评价内容</span><input id="rv2-text"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn" data-act="review-add">录入评价</button></div>'
  +"</div>";
 /* 团购验券 */
 var _vlog=(S.couponVerifyLog||[]).slice();
 S.groupBuyLog.forEach(function(g){
  if(!_vlog.some(function(v){return v.code===g.code&&v.date===g.date}))
   _vlog.push({platform:g.platform,name:g.name||"",code:g.code,amount:g.amount,
    status:"已核销",unverified:!!g.unverified,source:g.source||"",date:g.date,time:g.time})});
 h+='<div class="card" id="mktGroup" style="scroll-margin-top:175px"><h3>团购验券</h3>'
  +'<div class="row">'
  +S.groupChannels.map(function(g,i){return '<label class="switch" style="padding:4px 0">'
    +'<input type="checkbox" id="gc-on-'+i+'"'+(g.on?" checked":"")+"> "+esc(g.name)
    +' 抽佣 <input type="number" id="gc-rate-'+i+'" value="'+g.rate+'" style="width:64px;min-height:36px"> %</label>'}).join("")
  +'<button class="btn" data-act="group-channel-save">保存平台设置</button></div>'
  +'<div class="row" style="margin-top:12px"><select id="tg-platform" aria-label="团购平台">'
  +S.groupChannels.filter(function(g){return g.on}).map(function(g){
    return "<option>"+esc(g.name)+"</option>"}).join("")
  +"<option>自有券</option></select>"
  +'<input id="tg-code" placeholder="券码：扫码枪扫这里或手动输" class="grow">'
  +'<input id="tg-amt" type="number" placeholder="抵扣金额" style="width:160px">'
  +'<button class="btn teal big" data-act="verify-coupon2">验券核销</button>'
  +'<button class="btn teal big" data-act="coupon-scan-cam" data-ctx="marketing">📷 扫码验券</button>'
  +'<button class="btn big" data-act="coupon-scan-gun" data-ctx="marketing">扫码枪验券</button></div>'
  +'<p class="muted">摄像头扫二维码/条码、扫码枪扫入、手动输券码，三种都能验；扫到自动查券核销。结账时也能扫，核销金额自动抵扣结账。</p>'
  +'<div id="tg-result"></div><div id="tg-scan"></div>'
  +'<h4 style="margin:14px 0 6px">验券记录</h4>'
  +(_vlog.length?_vlog.slice(0,12).map(function(g){
     var ok=g.status!=="核销失败";
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(g.platform||"团购验券")
      +(g.name?" · "+esc(g.name):"")+" · "+esc(g.code)+"</b>"
      +'<div class="muted">'+g.date+" "+g.time
      +(ok?" · 抵扣 "+money(g.amount):" · "+esc(g.reason||"核销失败"))
      +(g.source?" · "+esc(g.source):"")+"</div></div>"
      +(g.unverified?'<span class="badge b-pending">人工核对</span>':"")
      +'<span class="badge '+(ok?"b-free":"b-off")+'">'+(ok?"已核销":"核销失败")+"</span></div>"}).join("")
    :'<p class="muted">暂无验券记录</p>')
  +"</div>";
 /* 营销方案 */
 h+='<div class="card" id="mktPlan" style="scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0">营销方案</h3>'
  +'<span class="badge b-free">已启用 '+PLAN_TEMPLATES.filter(function(t){return planState(t).on}).length+' 个</span>'
  +'<span class="badge b-gray">已关闭 '+PLAN_TEMPLATES.filter(function(t){return !planState(t).on}).length+' 个</span></div>'
  +'<p class="muted">点开关启用才生效，关闭配套活动立即失效、结账不再抵扣。</p>'
  +'<div class="tpl-grid">'
  +PLAN_TEMPLATES.map(function(t,i){var pst2=planState(t);
    return '<div class="tpl-card" style="cursor:default;text-align:left'+(pst2.on?"":";opacity:.62")+'">'
    +'<div class="row" style="align-items:flex-start"><b class="grow">'+esc(t[0])+"</b>"
    +'<span class="badge '+(pst2.on?"b-free":"b-gray")+'">'+(pst2.on?"已启用":"已关闭")+"</span></div>"
    +'<span style="margin-top:8px">'+esc(t[1])+"</span>"
    +'<span style="margin-top:6px">'+t[2].map(function(a){return esc(a[0])}).join(" + ")+"</span>"
    +(pst2.started?'<span class="muted" style="margin-top:6px">配套活动 '+pst2.onCount+"/"+pst2.list.length
      +" 已启用 · "+pst2.activeCount+" 个进行中</span>":"")
    +'<div style="margin-top:10px">'+mktSwitchHtml(pst2.on,"promo-plan",i)+"</div></div>"}).join("")
  +"</div></div>";
 /* 效果复盘 */
 var maxUsed=Math.max(1,Math.max.apply(null,S.promos.map(function(p){return p.used||0}).concat([1])));
 var issuedAll=S.coupons.reduce(function(n,c){return n+c.issued},0);
 var usedAll=S.coupons.reduce(function(n,c){return n+c.used},0);
 h+='<div class="card" id="mktReport" style="scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0">活动效果复盘</h3><span class="grow"></span>'
  +'<button class="btn" data-act="mkt-export">导出活动报表 Excel</button></div>'
  +'<div class="kpi" style="margin-top:14px">'
  +'<div class="card"><div class="l">活动参与总次数</div><div class="v">'+usedTotal+'</div></div>'
  +'<div class="card"><div class="l">活动带动营收</div><div class="v">'+money(S.promos.reduce(function(n,p){return n+(p.revenue||0)},0))+'</div></div>'
  +'<div class="card"><div class="l">优惠券发放 / 核销</div><div class="v">'+issuedAll+" / "+usedAll+'</div>'
  +'<div class="s">核销率 '+(issuedAll?Math.round(usedAll/issuedAll*100):0)+'%</div></div>'
  +'<div class="card"><div class="l">团购累计核销</div><div class="v">'+S.groupBuyLog.length+' 单</div>'
  +'<div class="s">抵扣合计 '+money(S.groupBuyLog.reduce(function(n,g){return n+g.amount},0))+"</div></div></div>"
  +S.promos.slice().sort(function(a,b){return (b.used||0)-(a.used||0)}).slice(0,10).map(function(p){
    return '<div class="bar-row"><div class="bl">'+esc(p.name)+'</div>'
     +'<div class="bar" style="width:'+Math.max(3,Math.round((p.used||0)/maxUsed*420))+'px"></div>'
     +"<b>"+(p.used||0)+" 次</b><span class=\"muted\">营收 "+money(p.revenue||0)
     +" · 让利 "+money(p.discountTotal||0)+"</span></div>"}).join("")
  +'<h4 style="margin:20px 0 8px">全部活动效果</h4>'
  +'<div style="overflow-x:auto"><table><tr><th>活动</th><th>分类/类型</th><th>状态</th>'
  +'<th>参与</th><th>领取/发放</th><th>售卖</th><th>转化率</th><th>让利</th>'
  +'<th>带动营收</th><th>预算</th><th>剩余限量</th></tr>'
  +S.promos.map(function(p){var pst3=promoState(p);
    return "<tr><td><b>"+esc(p.name)+"</b></td><td>"+esc(promoCat(p))+" · "
     +esc(p.type)+"</td><td>"+pst3.label+"</td><td>"+(p.used||0)+"</td><td>"
     +(p.claimed||0)+"</td><td>"+(p.sold||0)+"</td><td>"
     +(p.claimed?Math.round((p.used||0)/p.claimed*100)+"%":"—")+"</td>"
     +'<td class="money">'+money(p.discountTotal||0)+"</td>"
     +'<td class="money">'+money(p.revenue||0)+"</td><td>"
     +(p.budget?money(p.budget):"不限")+"</td><td>"
     +(promoStockLeft(p)===null?"不限":promoStockLeft(p))+"</td></tr>"}).join("")
  +"</table></div></div>";
 /* 规则设置 */
 var r=S.mktRules;
 h+='<div class="card" id="mktRules" style="scroll-margin-top:175px"><h3>活动规则与渠道设置</h3>'
  +'<div class="cols"><div>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-member"'+(r.stackMember?" checked":"")+'> 活动可与会员价/等级折扣叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-coupon"'+(r.stackCoupon?" checked":"")+'> 活动可与优惠券叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-group"'+(r.stackGroup?" checked":"")+'> 活动可与团购券叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-asset"'+(r.stackAsset?" checked":"")+'> 活动与资产活动同享（券/积分/储值），关=互斥</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-dish"'+(r.stackDish?" checked":"")+'> 活动与菜品活动同享，关=互斥</label>'
  +'<label class="switch"><input type="checkbox" id="mr-budget-warn"'+(r.budgetWarn?" checked":"")+'> 预算用完提醒</label>'
  +'<label class="switch"><input type="checkbox" id="mr-auto"'+(r.autoOnline?" checked":"")+'> 按日期上下线</label>'
  +'<label class="f" style="margin-top:10px"><span>单笔活动最高减免（元）</span>'
  +'<input id="mr-maxoff" type="number" value="'+(r.maxOff||0)+'"></label>'
  +'<label class="f"><span>活动到期提醒（天）</span>'
  +'<input id="mr-remind" type="number" value="'+(r.remindDays||3)+'"></label></div>'
  +"<div>"+multiPickHtml("mr-chan-pick","投放渠道开关",MKT_CHANNELS,
    MKT_CHANNELS.filter(function(c){return S.mktChannels[c]}),
    '<span style="display:none">'+MKT_CHANNELS.map(function(c){
      return '<input type="checkbox" class="mr-chan" data-c="'+c+'" value="'+c+'"'
       +(S.mktChannels[c]?" checked":"")+">"}).join("")+"</span>")
  +"</div></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="mkt-rules-save">保存活动规则</button>'
  +'</div></div>';
 return h;
}
