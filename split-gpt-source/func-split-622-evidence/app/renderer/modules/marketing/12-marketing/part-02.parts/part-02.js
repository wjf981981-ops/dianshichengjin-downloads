function __fsp599(L){return (S.dishes.map(function(d){return '<option value="'+d.id+'"'
    +((couponDraft||{}).dishId===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join(""))}
function __fsp577(L){return ((__fsp578(L) + __fsp599(L)))}
function __fsp576(L){return ((__fsp577(L) + ("</select></label>")))}
function __fsp575(L){return ((__fsp576(L) + ('<label class="f"><span>适用分类</span><select id="cp-cat"><option value="">全部分类</option>')))}
function __fsp600(L){return (Array.from(new Set(S.dishes.map(function(d){return d.cat}).filter(Boolean)))
    .map(function(x){return "<option"+((couponDraft||{}).cat===x?" selected":"")
     +">"+esc(x)+"</option>"}).join(""))}
function __fsp574(L){return ((__fsp575(L) + __fsp600(L)))}
function __fsp573(L){return ((__fsp574(L) + ("</select></label>")))}
function __fsp601(L){return (multiPickHtml("cp-chan-pick","适用渠道",["堂食","外卖","自提"],
    ((couponDraft||{}).channels?(couponDraft||{}).channels.split(",")
     :["堂食","外卖","自提"]),'<span style="display:none">'
    +["堂食","外卖","自提"].map(function(x){
      return '<input type="checkbox" class="cp-chan" value="'+x+'"'
       +(!(couponDraft||{}).channels
         ||(couponDraft||{}).channels.split(",").indexOf(x)>=0?" checked":"")
       +'>'}).join("")
    +"</span>"))}
function __fsp572(L){return ((__fsp573(L) + __fsp601(L)))}
function __fsp571(L){return ((__fsp572(L) + ('<label class="f"><span>可用时段起</span><input id="cp-tfrom" type="time" value="')))}
function __fsp602(L){return (esc((couponDraft||{}).timeFrom||""))}
function __fsp570(L){return ((__fsp571(L) + __fsp602(L)))}
function __fsp569(L){return ((__fsp570(L) + ('"></label>')))}
function __fsp568(L){return ((__fsp569(L) + ('<label class="f"><span>可用时段止</span><input id="cp-tto" type="time" value="')))}
function __fsp603(L){return (esc((couponDraft||{}).timeTo||""))}
function __fsp567(L){return ((__fsp568(L) + __fsp603(L)))}
function __fsp566(L){return ((__fsp567(L) + ('"></label>')))}
function __fsp604(L){return (multiPickHtml("cp-wd-pick","可用星期",
    [["1","周一"],["2","周二"],["3","周三"],["4","周四"],["5","周五"],["6","周六"],["0","周日"]],
    ((couponDraft||{}).weekdays?(couponDraft||{}).weekdays.split(",")
     :["1","2","3","4","5","6","0"]),'<span style="display:none">'
    +[["1"],["2"],["3"],["4"],["5"],["6"],["0"]].map(function(x){
      return '<input type="checkbox" class="cp-wd" value="'+x[0]+'"'
       +(!(couponDraft||{}).weekdays
         ||(couponDraft||{}).weekdays.split(",").indexOf(x[0])>=0?" checked":"")
       +'>'}).join("")
    +"</span>",true))}
function __fsp565(L){return ((__fsp566(L) + __fsp604(L)))}
function __fsp564(L){return ((__fsp565(L) + ('<label class="f"><span>每单限用（张）</span><input id="cp-perorder" type="number" value="')))}
function __fsp605(L){return ((couponDraft||{}).perOrderLimit||0)}
function __fsp563(L){return ((__fsp564(L) + __fsp605(L)))}
function __fsp562(L){return ((__fsp563(L) + ('"></label>')))}
function __fsp561(L){return ((__fsp562(L) + ('<label class="f"><span>领取后几天生效</span><input id="cp-delay" type="number" value="')))}
function __fsp606(L){return ((couponDraft||{}).delayDays||0)}
function __fsp560(L){return ((__fsp561(L) + __fsp606(L)))}
function __fsp559(L){return ((__fsp560(L) + ('"></label>')))}
function __fsp558(L){return ((__fsp559(L) + ('<label class="f"><span>过期前提醒（天）</span><input id="cp-remind" type="number" value="')))}
function __fsp607(L){return ((couponDraft||{}).expireRemindDays||0)}
function __fsp557(L){return ((__fsp558(L) + __fsp607(L)))}
function __fsp556(L){return ((__fsp557(L) + ('"></label>')))}
function __fsp555(L){return ((__fsp556(L) + ('<label class="f"><span>同手机号限领（张）</span><input id="cp-phonelimit" type="number" value="')))}
function __fsp608(L){return ((couponDraft||{}).phoneLimit||0)}
function __fsp554(L){return ((__fsp555(L) + __fsp608(L)))}
function __fsp553(L){return ((__fsp554(L) + ('"></label>')))}
function __fsp552(L){return ((__fsp553(L) + ('<label class="f"><span>售价（元，付费买券填）</span><input id="cp-price" type="number" value="')))}
function __fsp609(L){return ((couponDraft||{}).price||0)}
function __fsp551(L){return ((__fsp552(L) + __fsp609(L)))}
function __fsp550(L){return ((__fsp551(L) + ('"></label>')))}
function __fsp549(L){return ((__fsp550(L) + ('<label class="f"><span>限时抢券开抢时间</span><input id="cp-grab" type="datetime-local" value="')))}
function __fsp610(L){return (esc((couponDraft||{}).grabStart||""))}
function __fsp548(L){return ((__fsp549(L) + __fsp610(L)))}
function __fsp547(L){return ((__fsp548(L) + ('"></label>')))}
function __fsp546(L){return ((__fsp547(L) + ('<label class="f"><span>抢券每日限量（0不限）</span><input id="cp-grablimit" type="number" value="')))}
function __fsp611(L){return ((couponDraft||{}).grabDailyLimit||0)}
function __fsp545(L){return ((__fsp546(L) + __fsp611(L)))}
function __fsp544(L){return ((__fsp545(L) + ('"></label>')))}
function __fsp543(L){return ((__fsp544(L) + ('<label class="f wide"><span>使用说明</span><input id="cp-desc" placeholder="" value="')))}
function __fsp612(L){return (esc((couponDraft||{}).desc||""))}
function __fsp542(L){return ((__fsp543(L) + __fsp612(L)))}
function __fsp541(L){return ((__fsp542(L) + ('"></label>')))}
function __fsp540(L){return ((__fsp541(L) + ("</div>")))}
function __fsp539(L){return ((__fsp540(L) + ('<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">')))}
function __fsp538(L){return ((__fsp539(L) + ('<label class="switch"><input type="checkbox" id="cp-stack"')))}
function __fsp613(L){return ((couponDraft||{}).stackable===false?"":" checked")}
function __fsp537(L){return ((__fsp538(L) + __fsp613(L)))}
function __fsp536(L){return ((__fsp537(L) + ('> 可与其他优惠叠加</label>')))}
function __fsp535(L){return ((__fsp536(L) + ('<label class="switch"><input type="checkbox" id="cp-refund"')))}
function __fsp614(L){return ((couponDraft||{}).refundReturn===false?"":" checked")}
function __fsp534(L){return ((__fsp535(L) + __fsp614(L)))}
function __fsp533(L){return ((__fsp534(L) + ('> 退款退券</label>')))}
function __fsp532(L){return ((__fsp533(L) + ('<label class="switch"><input type="checkbox" id="cp-transfer"')))}
function __fsp615(L){return ((couponDraft||{}).transferable?" checked":"")}
function __fsp531(L){return ((__fsp532(L) + __fsp615(L)))}
function __fsp530(L){return ((__fsp531(L) + ('> 可转赠</label>')))}
function __fsp529(L){return ((__fsp530(L) + ('<label class="switch"><input type="checkbox" id="cp-on"')))}
function __fsp616(L){return ((couponDraft||{}).on?" checked":"")}
function __fsp528(L){return ((__fsp529(L) + __fsp616(L)))}
function __fsp527(L){return ((__fsp528(L) + ('> 新建后立即启用</label></div>')))}
function __fsp526(L){return ((__fsp527(L) + ('<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="coupon-add">')))}
function __fsp525(L){return ((__fsp526(L) + (couponDraft?(couponDraft._editId?"保存修改":"保存复制的优惠券"):"新建优惠券")))}
function __fsp524(L){return ((__fsp525(L) + ('</button>')))}
function __fsp523(L){return ((__fsp524(L) + (couponDraft?'<button class="btn big" data-act="coupon-copy-cancel">'
    +(couponDraft._editId?"取消编辑":"取消复制")+'</button>':"")))}
function __fsp522(L){return ((__fsp523(L) + ('</div>')))}
function __fsp521(L){return ((__fsp522(L) + ('<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--line)">')))}
function __fsp520(L){return ((__fsp521(L) + ('<h3 style="margin:0 0 6px;font-size:18px">会员优惠券导入</h3>')))}
function __fsp519(L){return ((__fsp520(L) + ('<p class="muted">按手机号或会员卡号把券发到会员账户（二选一填一项即可）；找不到会员的行跳过并列出，重复导入默认跳过（预览里可改照样发）。同手机号多个会员时发给先查到的那个；手机号和卡号都填时必须对应同一会员。</p>')))}
function __fsp518(L){return ((__fsp519(L) + ('<div class="row" style="flex-wrap:wrap;gap:8px"><b>选已有优惠券发名单</b>')))}
function __fsp517(L){return ((__fsp518(L) + ('<select id="cimp-tpl" aria-label="选已有优惠券">')))}
function __fsp617(L){return (S.coupons.length?S.coupons.map(function(c){
     return '<option value="'+c.id+'">'+esc(c.type)+" · "+esc(c.name)
      +"（库存 "+(c.stock||0)+(c.on?"":" · 已关闭")+"）</option>"}).join("")
    :'<option value="">暂无优惠券，先新建</option>')}
function __fsp516(L){return ((__fsp517(L) + __fsp617(L)))}
function __fsp515(L){return ((__fsp516(L) + ('</select>')))}
function __fsp514(L){return ((__fsp515(L) + ('<button class="btn" data-act="coupon-phones-template">下载名单模板 CSV</button>')))}
function __fsp513(L){return ((__fsp514(L) + ('<button class="btn teal" data-act="coupon-phones-template-xlsx">下载名单模板 Excel</button>')))}
function __fsp512(L){return ((__fsp513(L) + ('<label class="btn pri big">导入手机号/卡号名单（Excel/CSV）')))}
function __fsp511(L){return ((__fsp512(L) + ('<input type="file" id="coupon-phones-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>')))}
function __fsp510(L){return ((__fsp511(L) + ('<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px"><b>逐行填券信息导入</b>')))}
function __fsp509(L){return ((__fsp510(L) + ('<span class="muted">手机号或会员卡号二选一必填，并填优惠券名称；类型/面额/门槛/有效期至/张数选填，券名与已有券相同且不填面额时按已有券规则发。</span>')))}
function __fsp508(L){return ((__fsp509(L) + ('<button class="btn" data-act="coupon-import-template">下载模板 CSV</button>')))}
function __fsp507(L){return ((__fsp508(L) + ('<button class="btn teal" data-act="coupon-import-template-xlsx">下载模板 Excel</button>')))}
function __fsp506(L){return ((__fsp507(L) + ('<label class="btn pri big">导入会员优惠券（Excel/CSV）')))}
function __fsp505(L){return ((__fsp506(L) + ('<input type="file" id="member-coupon-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>')))}
function __fsp504(L){return ((__fsp505(L) + ('</div></div>')))}
function __fsp651(L){return ('<div class="card" id="mktCouponOps"><h3>券包 · 会员权益包</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>券包名</span><input id="pack-name" value="'+esc(L.mx.packName||"会员权益包")+'"></label>'
  +'<label class="f"><span>包内券1</span><select id="pack-c1">'+L.tplOpts(L.mx.packC1)+"</select></label>"
  +'<label class="f"><span>包内券2</span><select id="pack-c2"><option value="">无</option>'+L.tplOpts(L.mx.packC2)+"</select></label>"
  +'<label class="f"><span>包内券3</span><select id="pack-c3"><option value="">无</option>'+L.tplOpts(L.mx.packC3)+"</select></label>"
  +'<label class="f"><span>发给会员</span><select id="pack-member"><option value="all">全部会员</option>'+L.memOpts()+"</select></label>"
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-pack-issue">整包发放</button></div>'
  +'<h3 style="margin-top:22px">积分兑券 · 集点兑券 · 付费买券 · 限时抢券</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>会员</span><select id="ex-member">'+L.memOpts()+"</select></label>"
  +'<label class="f"><span>兑换券</span><select id="ex-coupon">'+L.tplOpts(L.mx.exCoupon)+"</select></label>"
  +'<label class="f"><span>所需积分</span><input id="ex-points" type="number" value="'+(L.mx.exPoints||500)+'"></label>'
  +'<label class="f"><span>所需集点</span><input id="ex-stamps" type="number" value="'+(L.mx.exStamps||8)+'"></label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">'
  +'<button class="btn" data-act="coupon-points-exchange">积分兑券</button>'
  +'<button class="btn" data-act="coupon-stamp-exchange">集点兑券</button>'
  +'<button class="btn" data-act="coupon-buy">付费买券</button>'
  +'<button class="btn" data-act="coupon-grab">限时抢券</button></div>'
  +'<h3 style="margin-top:22px">团购活动</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>团购券</span><select id="gb-coupon">'+L.tplOpts(L.mx.gbCoupon)+"</select></label>"
  +'<label class="f"><span>售价（实收）</span><input id="gb-price" type="number" value="'+(L.mx.gbPrice||79)+'"></label>'
  +'<label class="f"><span>面额（抵扣）</span><input id="gb-face" type="number" value="'+(L.mx.gbFace||100)+'"></label>'
  +'<label class="f"><span>购买会员</span><select id="gb-member">'+L.memOpts()+"</select></label>"
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="groupbuy-sell">售卖团购券</button>'
  +'<span class="badge">累计实收 '+money(L.mx.gbRevenue||0)+'</span>'
  +'<span class="badge">累计优惠 '+money(L.mx.gbOff||0)+'</span>'
  +'<span class="badge">已售 '+(L.mx.gbSold||0)+' 张</span></div>'
  +'<h3 style="margin-top:22px">膨胀大礼包</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>基础券</span><select id="inflate-coupon">'+L.tplOpts(L.mx.inflateCoupon)+"</select></label>"
  +'<label class="f"><span>每助力1人膨胀（元）</span><input id="inflate-step" type="number" value="'+(L.mx.inflateStep||5)+'"></label>'
  +'<label class="f"><span>最高膨胀到（元）</span><input id="inflate-max" type="number" value="'+(L.mx.inflateMax||50)+'"></label>'
  +'<label class="f"><span>领取会员</span><select id="inflate-member">'+L.memOpts()+"</select></label>"
  +'<label class="f"><span>已助力人数</span><input id="inflate-helpers" type="number" value="0"></label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-inflate">按助力发膨胀券</button></div>'
  +'<h3 style="margin-top:22px">群发礼品</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>礼品券</span><select id="gift-coupon">'+L.tplOpts(L.mx.giftCoupon)+"</select></label>"
  +'<label class="f"><span>群发人群</span><select id="gift-audience"><option value="all">全部会员</option>'
  +memberLevelsSorted().map(function(l){return '<option value="level:'+esc(l.name)+'">'+esc(l.name)+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="coupon-gift-blast">群发礼品券</button></div>'
  +'<h3 style="margin-top:22px">限时领券 · 累计赠券 · 低价换购 · 自动加菜</h3>'
  +'<div class="mp-form">'
  +pickChecks("mx-claim-wd","限时领券星期",weekdayOpts(),L.mx.claimWd||"2",true)
  +'<label class="f"><span>限时领券每日限量</span><input id="mx-claim-limit" type="number" value="'+(L.mx.claimLimit||90)+'"></label>'
  +'<label class="f"><span>累计消费满（元）赠券</span><input id="mx-acc-th" type="number" value="')}
function __fsp652(L){return (L.mx.accTh||1000)}
function __fsp650(L){return ((__fsp651(L) + __fsp652(L)))}
function __fsp649(L){return ((__fsp650(L) + ('"></label>')))}
function __fsp648(L){return ((__fsp649(L) + ('<label class="f"><span>累计赠券</span><select id="mx-acc-coupon">')))}
function __fsp647(L){return ((__fsp648(L) + (L.tplOpts(L.mx.accCoupon))))}
function __fsp646(L){return ((__fsp647(L) + ("</select></label>")))}
function __fsp645(L){return ((__fsp646(L) + ('<label class="f"><span>低价换购菜品</span><select id="mx-swap-dish"><option value="">未设置</option>')))}
function __fsp644(L){return ((__fsp645(L) + (S.dishes.map(function(d){return '<option value="'+d.id+'"'+(L.mx.swapDish===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join(""))))}
function __fsp643(L){return ((__fsp644(L) + ("</select></label>")))}
function __fsp642(L){return ((__fsp643(L) + ('<label class="f"><span>换购价（元）</span><input id="mx-swap-price" type="number" value="')))}
function __fsp653(L){return (L.mx.swapPrice||9.9)}
function __fsp641(L){return ((__fsp642(L) + __fsp653(L)))}
function __fsp640(L){return ((__fsp641(L) + ('"></label>')))}
function __fsp639(L){return ((__fsp640(L) + ('<label class="f"><span>满额可换购（元）</span><input id="mx-swap-th" type="number" value="')))}
function __fsp654(L){return (L.mx.swapTh||100)}
function __fsp638(L){return ((__fsp639(L) + __fsp654(L)))}
function __fsp637(L){return ((__fsp638(L) + ('"></label>')))}
function __fsp636(L){return ((__fsp637(L) + ('<label class="f"><span>自动加菜</span><select id="mx-auto-dish"><option value="">未设置</option>')))}
function __fsp635(L){return ((__fsp636(L) + (S.dishes.map(function(d){return '<option value="'+d.id+'"'+(L.mx.autoDish===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join(""))))}
function __fsp634(L){return ((__fsp635(L) + ("</select></label>")))}
function __fsp633(L){return ((__fsp634(L) + ('<label class="f"><span>自动加菜方式</span><select id="mx-auto-mode">')))}
function __fsp632(L){return ((__fsp633(L) + (["按人数","按桌台"].map(function(x){return '<option'+(L.mx.autoMode===x?" selected":"")+">"+x+"</option>"}).join(""))))}
function __fsp631(L){return ((__fsp632(L) + ("</select></label>")))}
function __fsp630(L){return ((__fsp631(L) + ("</div>")))}
function __fsp629(L){return ((__fsp630(L) + ('<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">')))}
function __fsp628(L){return ((__fsp629(L) + ('<label class="switch"><input type="checkbox" id="mx-auto-reducible"')))}
function __fsp627(L){return ((__fsp628(L) + (L.mx.autoReducible?" checked":"")))}
function __fsp626(L){return ((__fsp627(L) + ('> 自动加菜可减</label>')))}
function __fsp625(L){return ((__fsp626(L) + ('<label class="switch"><input type="checkbox" id="mx-best-coupon"')))}
function __fsp624(L){return ((__fsp625(L) + (L.mx.bestCoupon!==false?" checked":"")))}
function __fsp623(L){return ((__fsp624(L) + ('> 支付自动最优核销优惠券</label></div>')))}
function __fsp622(L){return ((__fsp623(L) + ('<div class="row" style="margin-top:12px"><button class="btn pri" data-act="mkt-extra-save">保存</button></div>')))}
function __fsp621(L){return ((__fsp622(L) + ('<h3 style="margin-top:22px">平台商家券核销</h3>')))}
function __fsp620(L){return ((__fsp621(L) + ('<div class="row" style="gap:8px;flex-wrap:wrap">')))}
function __fsp619(L){return ((__fsp620(L) + (["美团","大众点评","抖音","快手","微信","支付宝","小红书","视频号"].map(function(x){
    return '<span class="badge b-gray">'+x+'商家券 · 未授权</span>'}).join(""))))}
function __fsp618(L){return ((__fsp619(L) + ("</div></div>")))}
function __fsp657(L){return ('<div class="card" id="mktReport" style="scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0">活动效果复盘</h3><span class="grow"></span>'
  +'<button class="btn" data-act="mkt-export">导出活动报表 Excel</button></div>'
  +'<div class="kpi" style="margin-top:14px">'
  +'<div class="card"><div class="l">活动参与总次数</div><div class="v">'+L.usedTotal+'</div></div>'
  +'<div class="card"><div class="l">活动带动营收</div><div class="v">'+money(S.promos.reduce(function(n,p){return n+(p.revenue||0)},0))+'</div></div>'
  +'<div class="card"><div class="l">优惠券发放 / 核销</div><div class="v">'+L.issuedAll+" / "+L.usedAll+'</div>'
  +'<div class="s">核销率 '+(L.issuedAll?Math.round(L.usedAll/L.issuedAll*100):0)+'%</div></div>'
  +'<div class="card"><div class="l">团购累计核销</div><div class="v">'+S.groupBuyLog.length+' 单</div>'
  +'<div class="s">抵扣合计 '+money(S.groupBuyLog.reduce(function(n,g){return n+g.amount},0))+"</div></div></div>"
  +S.promos.slice().sort(function(a,b){return (b.used||0)-(a.used||0)}).slice(0,10).map(function(p){
    return '<div class="bar-row"><div class="bl">'+esc(p.name)+'</div>'
     +'<div class="bar" style="width:'+Math.max(3,Math.round((p.used||0)/L.maxUsed*420))+'px"></div>'
     +"<b>"+(p.used||0)+" 次</b><span class=\"muted\">营收 "+money(p.revenue||0)
     +" · 让利 "+money(p.discountTotal||0)+"</span></div>"}).join("")
  +'<h4 style="margin:20px 0 8px">全部活动效果</h4>'
  +'<div style="overflow-x:auto"><table><tr><th>活动</th><th>分类/类型</th><th>状态</th>'
  +'<th>参与</th><th>领取/发放</th><th>售卖</th><th>转化率</th><th>让利</th>'
  +'<th>带动营收</th><th>预算</th><th>剩余限量</th></tr>')}
function __fsp658(L){return (S.promos.map(function(p){var pst3=promoState(p);
    return "<tr><td><b>"+esc(p.name)+"</b></td><td>"+esc(promoCat(p))+" · "
     +esc(p.type)+"</td><td>"+pst3.label+"</td><td>"+(p.used||0)+"</td><td>"
     +(p.claimed||0)+"</td><td>"+(p.sold||0)+"</td><td>"
     +(p.claimed?Math.round((p.used||0)/p.claimed*100)+"%":"—")+"</td>"
     +'<td class="money">'+money(p.discountTotal||0)+"</td>"
     +'<td class="money">'+money(p.revenue||0)+"</td><td>"
     +(p.budget?money(p.budget):"不限")+"</td><td>"
     +(promoStockLeft(p)===null?"不限":promoStockLeft(p))+"</td></tr>"}).join(""))}
function __fsp656(L){return ((__fsp657(L) + __fsp658(L)))}
function __fsp655(L){return ((__fsp656(L) + ("</table></div></div>")))}
function __fsc659(L){
ensureMarketingCfg();
if(mktFilterStatus===null)mktFilterStatus="已启用";
L.onPromos=(S.promos.filter(promoActiveNow));
L.couponStock=(S.coupons.reduce(function(n,c){return n+(c.stock||0)},0));
L.todayGroup=(S.groupBuyLog.filter(function(g){return g.date===localToday()}).length);
L.usedTotal=(S.promos.reduce(function(n,p){return n+(p.used||0)},0));
L.h=('<div class="hero hero-row" style="margin-bottom:14px">'
  +'<div class="h-store">'+storeNameHtml()+'</div>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+L.onPromos.length+' 个</div><div class="l">进行中活动</div></div>'
  +'<div><div class="v">'+S.promos.length+' 个</div><div class="l">全部活动</div></div>'
  +'<div><div class="v">'+S.coupons.length+' 种 · '+L.couponStock+' 张</div><div class="l">优惠券库存</div></div>'
  +'<div><div class="v">'+L.todayGroup+' 单</div><div class="l">今日团购核销</div></div>'
  +'<div><div class="v">'+L.usedTotal+' 次</div><div class="l">活动累计参与</div></div>'
  +"</div>"
  +"</div>");
void((L.h += __fsp497(L)));
L.ep=(S.promos.filter(function(p){return p.id===promoEditId})[0]
  ||promoDraft||{});
L.h+='<div class="card" id="mktNew" style="scroll-margin-top:175px"><h3>'
  +(promoEditId?"编辑活动 · "+esc(L.ep.name||"")
    :promoDraft?"复制活动 · 改好保存":"新建活动")+"</h3>"
  +promoFormHtml(L.ep)
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="promo-add">'
  +(promoEditId?"保存活动修改":promoDraft?"保存复制的活动":"新建并启用活动")+"</button>"
  +((promoEditId||promoDraft)?'<button class="btn big" data-act="promo-new-reset">取消</button>':"")
  +'</div></div>';
L.h+='<div class="card" id="mktTpl" style="scroll-margin-top:175px"><h3>活动模板 · '
  +PROMO_DEFS.length+' 种</h3>'
  +PROMO_CATS.map(function(cat){
    return '<h4 style="margin:20px 0 10px">'+cat+'</h4><div class="tpl-grid">'
     +PROMO_DEFS.map(function(d,i){return[d,i]})
      .filter(function(x){return x[0][1]===cat})
      .map(function(x){var d=x[0],i=x[1];
       return '<div class="tpl-card" style="cursor:default;text-align:left">'
        +"<b>"+esc(d[0])+"</b><span>"+esc(d[3])+"</span>"
        +'<span class="muted" style="font-size:13px">'+esc(d[7])+"</span>"
        +'<div class="row" style="margin-top:10px">'
        +'<button class="btn pri" data-act="promo-tpl" data-id="'+i+'">一键创建并启用</button>'
        +'<button class="btn" data-act="promo-tpl-fill" data-id="'+i+'">改规则再建</button>'
        +"</div></div>"}).join("")
     +"</div>"}).join("")
  +"</div>";
void((L.h += __fsp504(L)));
if(!S.mktExtra)S.mktExtra={};
L.mx=(S.mktExtra);
L.tplOpts=(function(sel){return S.coupons.filter(function(c){return c.on}).map(function(c){
  return '<option value="'+c.id+'"'+(sel===c.id?" selected":"")+'>'+esc(c.type)+" · "+esc(c.name)+"</option>"}).join("")});
L.memOpts=(function(){return S.members.map(function(m){
  return '<option value="'+m.id+'">'+esc(m.name)+" "+esc(maskPhone(m.phone||""))+"（积分"+(m.points||0)+"）</option>"}).join("")});
void((L.h += __fsp618(L)));
L.useLog=(S.couponUseLog||[]);
L.expiring=([]);
}
function __fsc660(L){
S.members.forEach(function(m){(m.coupons||[]).forEach(function(c){
  if(c.used||!c.expireAt)return;
  var days=Math.round((new Date(c.expireAt)-new Date(localToday()))/86400000);
  if(days>=0&&days<=(c.expireRemindDays||3))
   L.expiring.push({m:m,c:c,days:days})})});
L.h+='<div class="card" id="mktCouponLog"><div class="row"><h3 style="margin:0">优惠券核销记录</h3>'
  +'<span class="grow"></span><button class="btn" data-act="coupon-log-export">导出核销记录 CSV</button></div>'
  +(L.useLog.length?L.useLog.slice(0,30).map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b>"
      +'<div class="mp-meta"><span class="badge">'+esc(x.type||"")+"</span>"
      +'<span class="badge">'+esc(x.member)+" "+esc(maskPhone(x.phone||""))+"</span>"
      +'<span class="badge">抵 '+money(x.amount)+"</span>"
      +'<span class="badge">'+esc(x.billId||"")+"</span>"
      +'<span class="badge">'+esc(x.time)+"</span></div></div></div>"}).join("")
    :'<p class="muted">暂无核销记录</p>')
  +'<h3 style="margin-top:22px">过期提醒</h3>'
  +(L.expiring.length?L.expiring.map(function(x){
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
}
function __fsc661(L){
if(!S.mktExtra)S.mktExtra={};
L.wx=(S.mktExtra);
L.h+='<div class="card" id="mktWecom"><div class="row"><h3 style="margin:0">企微运营</h3>'
  +'<span class="badge b-gray">企业微信未授权</span></div>'
  +'<div class="mp-form" style="margin-top:12px">'
  +'<label class="f"><span>企业ID</span><input id="wecom-corp" value="'+esc(L.wx.wecomCorp||"")+'"></label>'
  +'<label class="f"><span>应用ID</span><input id="wecom-agent" value="'+esc(L.wx.wecomAgent||"")+'"></label>'
  +'<label class="f"><span>客户群名称</span><input id="wecom-group" value="'+esc(L.wx.wecomGroup||"")+'"></label>'
  +"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="wecom-welcome"'+(L.wx.wecomWelcome?" checked":"")+'> 入群欢迎语</label>'
  +'<label class="switch"><input type="checkbox" id="wecom-tag"'+(L.wx.wecomTag?" checked":"")+'> 消费自动打标签</label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="wecom-save">保存企微设置</button></div>'
  +'<h3 style="margin-top:22px">短信营销</h3>'
  +'<div class="mp-form">'
  +'<label class="f wide"><span>短信内容</span><input id="smsm-text" value="'+esc(L.wx.smsText||"")+'" placeholder=""></label>'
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
L._vlog=((S.couponVerifyLog||[]).slice());
}
function __fsc662(L){
S.groupBuyLog.forEach(function(g){
  if(!L._vlog.some(function(v){return v.code===g.code&&v.date===g.date}))
   L._vlog.push({platform:g.platform,name:g.name||"",code:g.code,amount:g.amount,
    status:"已核销",unverified:!!g.unverified,source:g.source||"",date:g.date,time:g.time})});
L.h+='<div class="card" id="mktGroup" style="scroll-margin-top:175px"><h3>团购验券</h3>'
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
  +(L._vlog.length?L._vlog.slice(0,12).map(function(g){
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
L.h+='<div class="card" id="mktPlan" style="scroll-margin-top:175px">'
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
L.maxUsed=(Math.max(1,Math.max.apply(null,S.promos.map(function(p){return p.used||0}).concat([1]))));
L.issuedAll=(S.coupons.reduce(function(n,c){return n+c.issued},0));
L.usedAll=(S.coupons.reduce(function(n,c){return n+c.used},0));
void((L.h += __fsp655(L)));
L.r=(S.mktRules);
L.h+='<div class="card" id="mktRules" style="scroll-margin-top:175px"><h3>活动规则与渠道设置</h3>'
  +'<div class="cols"><div>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-member"'+(L.r.stackMember?" checked":"")+'> 活动可与会员价/等级折扣叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-coupon"'+(L.r.stackCoupon?" checked":"")+'> 活动可与优惠券叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-group"'+(L.r.stackGroup?" checked":"")+'> 活动可与团购券叠加</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-asset"'+(L.r.stackAsset?" checked":"")+'> 活动与资产活动同享（券/积分/储值），关=互斥</label>'
  +'<label class="switch"><input type="checkbox" id="mr-stack-dish"'+(L.r.stackDish?" checked":"")+'> 活动与菜品活动同享，关=互斥</label>'
  +'<label class="switch"><input type="checkbox" id="mr-budget-warn"'+(L.r.budgetWarn?" checked":"")+'> 预算用完提醒</label>'
  +'<label class="switch"><input type="checkbox" id="mr-auto"'+(L.r.autoOnline?" checked":"")+'> 按日期上下线</label>'
  +'<label class="f" style="margin-top:10px"><span>单笔活动最高减免（元）</span>'
  +'<input id="mr-maxoff" type="number" value="'+(L.r.maxOff||0)+'"></label>'
  +'<label class="f"><span>活动到期提醒（天）</span>'
  +'<input id="mr-remind" type="number" value="'+(L.r.remindDays||3)+'"></label></div>'
  +"<div>"+multiPickHtml("mr-chan-pick","投放渠道开关",MKT_CHANNELS,
    MKT_CHANNELS.filter(function(c){return S.mktChannels[c]}),
    '<span style="display:none">'+MKT_CHANNELS.map(function(c){
      return '<input type="checkbox" class="mr-chan" data-c="'+c+'" value="'+c+'"'
       +(S.mktChannels[c]?" checked":"")+">"}).join("")+"</span>")
  +"</div></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="mkt-rules-save">保存活动规则</button>'
  +'</div></div>';
return {__r:1,v:(L.h)}
}
function vMarketing(){var L={__this:this,__args:arguments};var __hs=[__fsc659,__fsc660,__fsc661,__fsc662];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* func-split: merged into earlier part */
/* func-split: merged into earlier part */
