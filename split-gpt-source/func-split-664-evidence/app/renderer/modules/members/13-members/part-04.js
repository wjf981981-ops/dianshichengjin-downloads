/* split-deep2: modules/members/13-members.js 第2182-2801行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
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
function __fsc4377(L){
L.nx=(nextLevelOf(L.m));
L.unused=((L.m.coupons||[]).filter(function(c){return !c.used}));
L.fam=(Array.isArray(L.m.familyPhones)?L.m.familyPhones:String(L.m.familyPhones||"").split(/[,，、\s]+/).filter(Boolean));
L.linked=(S.members.filter(function(x){return x.id!==L.m.id&&(L.fam.indexOf(x.phone)>=0
     ||(Array.isArray(x.familyPhones)&&x.familyPhones.indexOf(L.m.phone)>=0))}));
L.phones=([L.m.phone].concat(L.linked.map(function(x){return x.phone})));
L.linkAmt=(memberSpentBills(L.m)+L.linked.reduce(function(a,x){return a+memberSpentBills(x)},0));
L.linkCnt=((S.bills||[]).filter(function(b){return !b.voided&&(memberOwnsBill(L.m,b)||L.linked.some(function(x){return memberOwnsBill(x,b)}))}).length);
L._sr=(storeRecOf(L.m.storeId||S.currentStoreId));
}
function __fsc4378(L){
L.createStore=(L._sr?(L._sr.storeName||L._sr.name||"本店"):((S.store&&S.store.name)||"本店"));
L.linkCards=(L.linked.map(function(x){return x.cardNo||x.phone})
     .concat((L.m.cards||[]).map(function(c){return (c.name||c.kind||"卡")+(c.code?" "+c.code:"")})));
}
function __fsc4379(L){
return {__r:1,v:('<tr><td><button class="mini" data-act="member-detail" data-id="'+L.m.id+'">编辑</button>'
     +' <button class="mini red" data-act="member-del" data-id="'+L.m.id+'">删除会员</button></td><td><b>'+esc(L.m.name)+"</b></td><td>"+esc(L.m.gender||"—")+"</td><td>"+esc(maskPhone(L.m.phone))
     +'<div class="muted">'+esc(L.m.cardNo||"")+"</div></td><td>"
     +'<select data-member-level="'+L.m.id+'" aria-label="会员等级" style="min-height:38px;padding:6px 9px">'
     +existingMemberLevels().map(function(l){
       return '<option'+(l.name===L.m.level?" selected":"")+">"+esc(l.name)+"</option>"}).join("")+"</select>"
     +'</td><td class="money"><b>'+money(L.m.balance||0)+'</b></td><td class="money">'+money(Math.max(0,(L.m.balance||0)-(L.m.giftBalance||0)))+'</td><td class="money">'+money(L.m.giftBalance||0)+"</td><td>"+L.m.points+"</td><td>"
     +money(memberSpentBills(L.m))+'</td><td class="money">'+money(L.linkAmt)+"</td><td>"+L.linkCnt+" 次</td><td>"
     +(L.nx?"再消费 "+money(Math.max(0,L.nx.threshold-memberSpentBills(L.m)))+" 升"+esc(L.nx.name):"已是最高等级")
     +"</td><td>"+(L.m.birthday?esc(String(L.m.birthday).slice(-5)):"—")+"</td><td>"
     +"<button class=\"mini\" data-act=\"member-coupons\" data-id=\""+L.m.id+"\">"
     +(L.unused.length?L.unused.length+" 张未用":"发券")+"</button>"
     +"</td><td>"+esc(L.m.joinedAt||"—")+"</td><td>"+esc(L.createStore)+"</td><td>"
     +esc(L.linkCards.length?L.linkCards.join("、"):"—")
     +'</td><td><span class="badge '+(L.m.cardStatus==="正常"?"b-free":"b-res")+'">'
     +esc(L.m.cardStatus||"正常")+"</span></td></tr>")}
}
function __fsd4376(Lup,__this,__args,m){var L={__up:Lup,__this:__this,__args:__args};L.m=m;var __hs=[__fsc4377,__fsc4378,__fsc4379];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4375(L){return (function (m){return __fsd4376(L,this,arguments,m)})}
function __fsp4374(L){return ((L.pageList).map(__fsp4375(L)))}
function __fsp4373(L){return (__fsp4374(L).join(("")))}
function __fsp4372(L){return ((('<div class="mem-scroll"><table class="mem-table"><tr><th>编辑</th><th>姓名</th><th>性别</th><th>手机号 / 卡号</th><th>等级</th><th>总余额</th><th>储值余额</th><th>赠送余额</th><th>积分</th><th>累计消费</th><th>关联消费金额</th><th>关联消费次数</th><th>升级进度</th><th>生日</th><th>优惠券</th><th>办卡时间</th><th>创建门店</th><th>关联积分卡</th><th>卡状态</th></tr>') + __fsp4373(L)))}
function __fsp4371(L){return ((__fsp4372(L) + ("</table></div>")))}
function __fsp4370(L){return (((L.list.length)?__fsp4371(L):('<p class="muted" style="padding:16px 0">暂无会员</p>')))}
function __fsp4369(L){return ((('<div class="card" id="memberList" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员查询</h3>'
  +'<span class="muted">共 '+S.members.length+' 人 · 查到 '+L.list.length+' 人 · 余额合计 '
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
  +'<button class="btn" data-act="member-search-clear">清空</button></div>') + __fsp4370(L)))}
function __fsp4368(L){return ((__fsp4369(L) + (L._pages>1?'<div class="row" style="margin-top:10px;align-items:center">'
   +'<button class="btn" data-act="member-page" data-v="prev"'
   +(memPage<=1?" disabled":"")+'>上一页</button>'
   +'<span class="muted">第 '+memPage+' / '+L._pages+' 页 · 共 '+L.list.length+' 人</span>'
   +'<button class="btn" data-act="member-page" data-v="next"'
   +(memPage>=L._pages?" disabled":"")+'>下一页</button></div>':"")))}
function __fsp4367(L){return ((__fsp4368(L) + ("</div>")))}
function __fsc4380(L){
ensureMemberCfg();
L.st=(S.store);
L.jump=([["memberRecharge","储值充值","充值 · 活动 · 余额 · 流水"],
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
  ["memberImportExport","会员导入","CSV · Excel · 模板设置"]]);
L.h=(memberRechargeHeroHtml());
L.h+=memberCardSchemeHtml();
L.h+=memberLevelsHtml();
L.h+=memberPromosHtml();
L.h+=memberPacksHtml();
L.h+=memberAssetsHtml();
L.h+=memberFinanceFlowHtml();
L.h+=memberRfmHtml();
L.h+=memberWakeHtml();
L.h+=memberReportHtml();
if(memLevelF!=="全部等级"&&!existingMemberLevels().some(function(l){return l.name===memLevelF}))memLevelF="全部等级";
L.q=(memSearchQ.trim().toLowerCase());
L.list=(S.members.filter(function(m){
  if(memLevelF!=="全部等级"&&m.level!==memLevelF)return false;
  if(memCardF!=="全部状态"&&m.cardStatus!==memCardF)return false;
  if(!L.q)return true;
  return m.name.toLowerCase().indexOf(L.q)>=0||String(m.phone).indexOf(L.q)>=0
   ||(m.cardNo||"").toLowerCase().indexOf(L.q)>=0}));
L.h+=memberCardQueryHtml();
L._pages=(Math.max(1,Math.ceil(L.list.length/MEM_PAGE_SIZE)));
if(memPage>L._pages)memPage=L._pages;
if(memPage<1)memPage=1;
L.pageList=(L.list.slice((memPage-1)*MEM_PAGE_SIZE,memPage*MEM_PAGE_SIZE));
void((L.h += __fsp4367(L)));
}
function __fsc4381(L){
L.h+='<div class="card" id="memberAdd"><h3>手动新增会员（开卡）</h3>'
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
L.h+=memberBirthdaySmsHtml();
L.h+=memberImportExportHtml();
return {__r:1,v:(L.h)}
}
function vMembers(){var L={__this:this,__args:arguments};var __hs=[__fsc4380,__fsc4381];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
