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
