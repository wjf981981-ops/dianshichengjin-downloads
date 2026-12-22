/* split-deep2: modules/members/13-members.js 第2182-2801行 (part 4/4), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsp104658(__fsL104613){return (S.rechargePacks.slice().sort(function(a,b){
     return (a.sort||0)-(b.sort||0)||a.amt-b.amt}))}
function __fsc104661(__fsL104613){
__fsL104613.F=function F(k,label,val,type){return '<label class="f"><span>'+label
     +'</span><input id="pk-'+k+'-'+__fsL104613.pk.id+'" type="'+(type||"number")
     +'" value="'+esc(val==null?"":val)+'"></label>'};
__fsL104613.SEL=function SEL(k,label,opts,cur){return '<label class="f"><span>'+label
     +'</span><select id="pk-'+k+'-'+__fsL104613.pk.id+'">'
     +opts.map(function(o){return '<option value="'+esc(o[0])+'"'
       +((cur||"")===o[0]?" selected":"")+">"+esc(o[1])+"</option>"}).join("")
     +"</select></label>"};
}
function __fsp104705(__fsL104613){return ('<div class="tpl-card" id="pack-'+__fsL104613.pk.id+'" style="cursor:default;text-align:left'
     +(__fsL104613.pk.on?"":";opacity:.92")+'"><b style="color:#1a1408;font-size:18px">'
     +esc(__fsL104613.pk.name||("充 "+__fsL104613.pk.amt+" 送 "+__fsL104613.pk.gift))+"</b>"
     +(__fsL104613.pk.on?'<span class="badge b-free">已启用</span>'
       :'<span class="badge" style="background:#3a3d45;color:#fff">已关闭</span>')
     +(__fsL104613.pk.tag==="新建"?'<span class="badge" style="background:#b98a45;color:#fff">新建未启用</span>'
       :__fsL104613.pk.tag?'<span class="badge b-free">'+esc(__fsL104613.pk.tag)+"</span>":"")
     +"<span>充 "+__fsL104613.pk.amt+" 送 "+__fsL104613.pk.gift+" · 赠积分 "+(__fsL104613.pk.points||0)
     +" · 到账 "+(__fsL104613.pk.amt+__fsL104613.pk.gift)
     +(__fsL104613.pk.level?" · "+esc(__fsL104613.pk.level):"")
     +(__fsL104613.pk.perLimit?" · 每人限购"+__fsL104613.pk.perLimit+"次":"")
     +((__fsL104613.pk.start||__fsL104613.pk.end)?" · "+esc(__fsL104613.pk.start||"即日起")+"至"+esc(__fsL104613.pk.end||"长期"):"")
     +"</span>"
     +'<div class="mp-form" style="margin-top:8px'
     +((window._packEdit===__fsL104613.pk.id||__fsL104613.pk.tag==="新建")?"":";display:none")+'">'
     +__fsL104613.F("name","套餐名",__fsL104613.pk.name||"","text")
     +__fsL104613.F("amt","储值额",__fsL104613.pk.amt)+__fsL104613.F("gift","赠送额",__fsL104613.pk.gift)
     +__fsL104613.F("points","赠积分",__fsL104613.pk.points||0)
     +__fsL104613.SEL("giftmode","赠送方式",[["fixed","固定赠送"],["ratio","按比例赠送"]],__fsL104613.pk.giftMode||"fixed")
     +__fsL104613.F("giftratio","赠送比例（%）",__fsL104613.pk.giftRatio||"")
     +__fsL104613.SEL("pointsmode","赠积分方式",[["fixed","固定积分"],["ratio","按比例积分"]],__fsL104613.pk.pointsMode||"fixed")
     +__fsL104613.F("pointsratio","积分比例（每元积分）",__fsL104613.pk.pointsRatio||""))}
function __fsp104706(__fsL104613){return (__fsL104613.F("giftdays","赠送额有效期（天）",__fsL104613.pk.giftDays||""))}
function __fsp104704(__fsL104613){return ((__fsp104705(__fsL104613) + __fsp104706(__fsL104613)))}
function __fsp104707(__fsL104613){return (__fsL104613.F("baldays","储值有效期（天）",__fsL104613.pk.balanceValidDays||""))}
function __fsp104703(__fsL104613){return ((__fsp104704(__fsL104613) + __fsp104707(__fsL104613)))}
function __fsp104708(__fsL104613){return (__fsL104613.SEL("level","适用会员等级",[["全部会员","全部会员"]]
       .concat(memberLevelsSorted().map(function(l){return [l.name,l.name]})),
       __fsL104613.pk.level||"全部会员"))}
function __fsp104702(__fsL104613){return ((__fsp104703(__fsL104613) + __fsp104708(__fsL104613)))}
function __fsp104709(__fsL104613){return (__fsL104613.SEL("store","适用门店",[["全部","全部门店"]]
       .concat((S.storeAccounts||[]).map(function(x){
         return [x.id,x.storeName||x.name||x.id]})),__fsL104613.pk.storeScope||"全部"))}
function __fsp104701(__fsL104613){return ((__fsp104702(__fsL104613) + __fsp104709(__fsL104613)))}
function __fsp104700(__fsL104613){return ((__fsp104701(__fsL104613) + (__fsL104613.SEL("universal","门店通用",[["1","门店通用"],["0","仅本店"]],
       __fsL104613.pk.storeUniversal===false?"0":"1"))))}
function __fsp104710(__fsL104613){return (__fsL104613.SEL("coupon","赠优惠券",[["","不赠券"]]
       .concat((S.coupons||[]).map(function(c){return [c.id,c.name]})),
       __fsL104613.pk.couponId||""))}
function __fsp104699(__fsL104613){return ((__fsp104700(__fsL104613) + __fsp104710(__fsL104613)))}
function __fsp104711(__fsL104613){return (__fsL104613.F("couponqty","赠券张数",__fsL104613.pk.couponQty||1))}
function __fsp104698(__fsL104613){return ((__fsp104699(__fsL104613) + __fsp104711(__fsL104613)))}
function __fsp104712(__fsL104613){return (__fsL104613.SEL("dish","赠菜品",[["","不赠菜"]]
       .concat((S.dishes||[]).map(function(d){return [d.id,d.name]})),
       __fsL104613.pk.giftDishId||""))}
function __fsp104697(__fsL104613){return ((__fsp104698(__fsL104613) + __fsp104712(__fsL104613)))}
function __fsp104713(__fsL104613){return (__fsL104613.F("perlimit","每人限购次数",__fsL104613.pk.perLimit||""))}
function __fsp104696(__fsL104613){return ((__fsp104697(__fsL104613) + __fsp104713(__fsL104613)))}
function __fsp104714(__fsL104613){return (__fsL104613.F("maxtimes","单会员最大充值次数",__fsL104613.pk.maxRechargeTimes||""))}
function __fsp104695(__fsL104613){return ((__fsp104696(__fsL104613) + __fsp104714(__fsL104613)))}
function __fsp104694(__fsL104613){return ((__fsp104695(__fsL104613) + (__fsL104613.SEL("firstonly","仅首次充值",[["0","不限"],["1","仅首次"]],
       __fsL104613.pk.firstRechargeOnly?"1":"0"))))}
function __fsp104715(__fsL104613){return (__fsL104613.F("start","开始日期",__fsL104613.pk.start||"","date"))}
function __fsp104693(__fsL104613){return ((__fsp104694(__fsL104613) + __fsp104715(__fsL104613)))}
function __fsp104716(__fsL104613){return (__fsL104613.F("end","结束日期",__fsL104613.pk.end||"","date"))}
function __fsp104692(__fsL104613){return ((__fsp104693(__fsL104613) + __fsp104716(__fsL104613)))}
function __fsp104717(__fsL104613){return (__fsL104613.SEL("showcycle","时段展示",[["","每天"],["weekly","每周几"],["monthly","每月几号"]],
       __fsL104613.pk.showCycle||""))}
function __fsp104691(__fsL104613){return ((__fsp104692(__fsL104613) + __fsp104717(__fsL104613)))}
function __fsp104690(__fsL104613){return ((__fsp104691(__fsL104613) + (__fsL104613.F("showday","展示日（每周几0-6/每月几号）",__fsL104613.pk.showDay==null?"":__fsL104613.pk.showDay))))}
function __fsp104718(__fsL104613){return (__fsL104613.SEL("refundrule","退款赠送额扣回",
       [["deduct","扣回赠送额"],["keep","不扣回"],["proportional","按比例扣回"]],
       __fsL104613.pk.refundRule||"proportional"))}
function __fsp104689(__fsL104613){return ((__fsp104690(__fsL104613) + __fsp104718(__fsL104613)))}
function __fsp104719(__fsL104613){return (__fsL104613.SEL("order","消费顺序",
       [["giftFirst","先赠送后本金"],["principalFirst","先本金后赠送"]],
       __fsL104613.pk.consumeOrder||"giftFirst"))}
function __fsp104688(__fsL104613){return ((__fsp104689(__fsL104613) + __fsp104719(__fsL104613)))}
function __fsp104687(__fsL104613){return ((__fsp104688(__fsL104613) + (__fsL104613.SEL("invoice","可开发票",[["1","可开"],["0","不可开"]],
       __fsL104613.pk.invoice===false?"0":"1"))))}
function __fsp104720(__fsL104613){return (__fsL104613.F("multiple","储值倍数规则（2-5倍）",__fsL104613.pk.multipleRule||""))}
function __fsp104686(__fsL104613){return ((__fsp104687(__fsL104613) + __fsp104720(__fsL104613)))}
function __fsp104721(__fsL104613){return (__fsL104613.F("firstusepct","首次使用储值比例上限（%）",__fsL104613.pk.firstUsePct||""))}
function __fsp104685(__fsL104613){return ((__fsp104686(__fsL104613) + __fsp104721(__fsL104613)))}
function __fsp104684(__fsL104613){return ((__fsp104685(__fsL104613) + (__fsL104613.SEL("automatch","自定义储值向下匹配档位",[["1","自动匹配"],["0","不匹配"]],
       __fsL104613.pk.autoMatchDown===false?"0":"1"))))}
function __fsp104722(__fsL104613){return (__fsL104613.F("tag","推荐标签",__fsL104613.pk.tag||"","text"))}
function __fsp104683(__fsL104613){return ((__fsp104684(__fsL104613) + __fsp104722(__fsL104613)))}
function __fsp104723(__fsL104613){return (__fsL104613.F("sort","排序",__fsL104613.pk.sort||""))}
function __fsp104682(__fsL104613){return ((__fsp104683(__fsL104613) + __fsp104723(__fsL104613)))}
function __fsp104681(__fsL104613){return ((__fsp104682(__fsL104613) + ("</div>")))}
function __fsp104680(__fsL104613){return ((__fsp104681(__fsL104613) + ('<div class="row" style="margin-top:10px">')))}
function __fsp104679(__fsL104613){return ((__fsp104680(__fsL104613) + (mktSwitchHtml(__fsL104613.pk.on,"pack-toggle",__fsL104613.pk.id))))}
function __fsp104678(__fsL104613){return ((__fsp104679(__fsL104613) + ('<button class="btn" data-act="pack-edit-toggle" data-id="')))}
function __fsp104677(__fsL104613){return ((__fsp104678(__fsL104613) + (__fsL104613.pk.id)))}
function __fsp104676(__fsL104613){return ((__fsp104677(__fsL104613) + ('">')))}
function __fsp104675(__fsL104613){return ((__fsp104676(__fsL104613) + (window._packEdit===__fsL104613.pk.id?"收起":"编辑套餐")))}
function __fsp104674(__fsL104613){return ((__fsp104675(__fsL104613) + ('</button>')))}
function __fsp104673(__fsL104613){return ((__fsp104674(__fsL104613) + ('<button class="btn" data-act="pack-copy" data-id="')))}
function __fsp104672(__fsL104613){return ((__fsp104673(__fsL104613) + (__fsL104613.pk.id)))}
function __fsp104671(__fsL104613){return ((__fsp104672(__fsL104613) + ('">复制套餐</button>')))}
function __fsp104670(__fsL104613){return ((__fsp104671(__fsL104613) + ('<button class="btn" data-act="pack-copy-text" data-id="')))}
function __fsp104669(__fsL104613){return ((__fsp104670(__fsL104613) + (__fsL104613.pk.id)))}
function __fsp104668(__fsL104613){return ((__fsp104669(__fsL104613) + ('">复制内容</button>')))}
function __fsp104667(__fsL104613){return ((__fsp104668(__fsL104613) + ('<button class="btn pri" data-act="pack-save" data-id="')))}
function __fsp104666(__fsL104613){return ((__fsp104667(__fsL104613) + (__fsL104613.pk.id)))}
function __fsp104665(__fsL104613){return ((__fsp104666(__fsL104613) + ('">保存</button>')))}
function __fsp104664(__fsL104613){return ((__fsp104665(__fsL104613) + ('<button class="mini red" data-act="pack-del" data-id="')))}
function __fsp104663(__fsL104613){return ((__fsp104664(__fsL104613) + (__fsL104613.pk.id)))}
function __fsp104662(__fsL104613){return ((__fsp104663(__fsL104613) + ('">删除</button>')))}
function __fsc104724(__fsL104613){
return {__r:1,v:((__fsp104662(__fsL104613) + ("</div></div>")))};
}
function __fsd104660(Lup,__this,__args,pk){var __fsL104613={__up:Lup,__this:__this,__args:__args};__fsL104613.pk=pk;var __hs=[__fsc104661,__fsc104724];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104613);if(__o&&__o.__r)return __o.v}}
function __fsp104659(__fsL104613){return (function (pk){return __fsd104660(__fsL104613,this,arguments,pk)})}
function __fsp104657(__fsL104613){return (__fsp104658(__fsL104613).map(__fsp104659(__fsL104613)))}
function __fsp104656(__fsL104613){return (__fsp104657(__fsL104613).join(("")))}
function __fsp104655(__fsL104613){return ((('<div class="card" id="memberPacks" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">储值套餐 · 积分规则</h3>'
  +'<span class="grow"></span>'
  +bulkBtn("pack")+'<button class="btn" data-act="pack-clear-closed">批量清已关闭</button>'
  +'<button class="btn pri big" data-act="pack-add">＋ 新建储值套餐</button></div>'
  +'<div class="tpl-grid" style="margin-top:14px">') + __fsp104656(__fsL104613)))}
function __fsp104654(__fsL104613){return ((__fsp104655(__fsL104613) + ("</div>")))}
function __fsp104653(__fsL104613){return ((__fsp104654(__fsL104613) + ('<div class="row" style="margin-top:16px"><h4 style="margin:0">积分规则</h4>')))}
function __fsp104652(__fsL104613){return ((__fsp104653(__fsL104613) + ('<span class="grow"></span><button class="btn" data-act="points-rule-toggle">')))}
function __fsp104651(__fsL104613){return ((__fsp104652(__fsL104613) + (window._ptsRuleOpen?"收起":"展开积分规则")))}
function __fsp104650(__fsL104613){return ((__fsp104651(__fsL104613) + ('</button></div>')))}
function __fsp104649(__fsL104613){return ((__fsp104650(__fsL104613) + ('<div class="cols" style="margin-top:12px')))}
function __fsp104648(__fsL104613){return ((__fsp104649(__fsL104613) + (window._ptsRuleOpen?"":";display:none")))}
function __fsp104647(__fsL104613){return ((__fsp104648(__fsL104613) + ('"><div>')))}
function __fsp104646(__fsL104613){return ((__fsp104647(__fsL104613) + ('<label class="f"><span>积分有效期（天，0=长期）</span>')))}
function __fsp104645(__fsL104613){return ((__fsp104646(__fsL104613) + ('<input id="mr-points-days" type="number" min="0" value="')))}
function __fsp104725(__fsL104613){return (S.memberRules.pointsValidDays||0)}
function __fsp104644(__fsL104613){return ((__fsp104645(__fsL104613) + __fsp104725(__fsL104613)))}
function __fsp104643(__fsL104613){return ((__fsp104644(__fsL104613) + ('"></label>')))}
function __fsp104642(__fsL104613){return ((__fsp104643(__fsL104613) + ('<label class="f"><span>积分过期提前提醒（天）</span>')))}
function __fsp104641(__fsL104613){return ((__fsp104642(__fsL104613) + ('<input id="mr-points-warn" type="number" min="0" value="')))}
function __fsp104726(__fsL104613){return (S.memberRules.pointsWarnDays||30)}
function __fsp104640(__fsL104613){return ((__fsp104641(__fsL104613) + __fsp104726(__fsL104613)))}
function __fsp104639(__fsL104613){return ((__fsp104640(__fsL104613) + ('"></label>')))}
function __fsp104638(__fsL104613){return ((__fsp104639(__fsL104613) + ('<label class="f"><span>兑换门槛（最低积分，0=不限）</span>')))}
function __fsp104637(__fsL104613){return ((__fsp104638(__fsL104613) + ('<input id="mr-pts-min" type="number" min="0" value="')))}
function __fsp104727(__fsL104613){return (S.memberRules.ptsExMin||0)}
function __fsp104636(__fsL104613){return ((__fsp104637(__fsL104613) + __fsp104727(__fsL104613)))}
function __fsp104635(__fsL104613){return ((__fsp104636(__fsL104613) + ('"></label>')))}
function __fsp104634(__fsL104613){return ((__fsp104635(__fsL104613) + ('<label class="f"><span>每人每日兑换次数（0=不限）</span>')))}
function __fsp104633(__fsL104613){return ((__fsp104634(__fsL104613) + ('<input id="mr-pts-dtimes" type="number" min="0" value="')))}
function __fsp104728(__fsL104613){return (S.memberRules.ptsExDailyTimes||0)}
function __fsp104632(__fsL104613){return ((__fsp104633(__fsL104613) + __fsp104728(__fsL104613)))}
function __fsp104631(__fsL104613){return ((__fsp104632(__fsL104613) + ('"></label>')))}
function __fsp104630(__fsL104613){return ((__fsp104631(__fsL104613) + ('<label class="f"><span>每人每日兑换积分上限（0=不限）</span>')))}
function __fsp104629(__fsL104613){return ((__fsp104630(__fsL104613) + ('<input id="mr-pts-dpoints" type="number" min="0" value="')))}
function __fsp104729(__fsL104613){return (S.memberRules.ptsExDailyPoints||0)}
function __fsp104628(__fsL104613){return ((__fsp104629(__fsL104613) + __fsp104729(__fsL104613)))}
function __fsp104627(__fsL104613){return ((__fsp104628(__fsL104613) + ('"></label>')))}
function __fsp104626(__fsL104613){return ((__fsp104627(__fsL104613) + ('<label class="f"><span>兑菜品（每1元菜价所需积分）</span>')))}
function __fsp104625(__fsL104613){return ((__fsp104626(__fsL104613) + ('<input id="mr-pts-dishrate" type="number" min="1" value="')))}
function __fsp104730(__fsL104613){return (S.memberRules.ptsDishPerYuan||10)}
function __fsp104624(__fsL104613){return ((__fsp104625(__fsL104613) + __fsp104730(__fsL104613)))}
function __fsp104623(__fsL104613){return ((__fsp104624(__fsL104613) + ('"></label>')))}
function __fsp104622(__fsL104613){return ((__fsp104623(__fsL104613) + ("</div><div>")))}
function __fsp104621(__fsL104613){return ((__fsp104622(__fsL104613) + ('<div class="row" style="flex-wrap:wrap;gap:14px;margin-bottom:12px">')))}
function __fsp104620(__fsL104613){return ((__fsp104621(__fsL104613) + ([["mr-pts-balance","兑余额",S.memberRules.ptsExBalance],
    ["mr-pts-coupon","兑优惠券",S.memberRules.ptsExCoupon],
    ["mr-pts-dish","兑菜品",S.memberRules.ptsExDish],
    ["mr-pts-gift","兑礼品",S.memberRules.ptsExGift]].map(function(o){
     return '<label class="switch"><input type="checkbox" id="'+o[0]+'"'
      +(o[2]!==false?" checked":"")+"> "+o[1]+"</label>"}).join(""))))}
function __fsp104619(__fsL104613){return ((__fsp104620(__fsL104613) + ("</div>")))}
function __fsp104618(__fsL104613){return ((__fsp104619(__fsL104613) + ('<h4 style="margin:4px 0 8px">积分兑礼品</h4>')))}
function __fsp104731(__fsL104613){return ((S.pointsGifts||[]).map(function(g){
    return '<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">'
     +'<label class="switch"><input type="checkbox" id="pg-on-'+g.id+'"'
     +(g.on?" checked":"")+"> 启用</label>"
     +'<label class="f" style="margin:0"><span>礼品名</span><input id="pg-name-'+g.id+'" value="'+esc(g.name)+'"></label>'
     +'<label class="f" style="margin:0"><span>所需积分</span><input id="pg-points-'+g.id+'" type="number" min="1" value="'+(g.points||0)+'"></label>'
     +'<label class="f" style="margin:0"><span>加现金（元）</span><input id="pg-cash-'+g.id+'" type="number" min="0" value="'+(g.cash||0)+'"></label>'
     +'<label class="f" style="margin:0"><span>库存</span><input id="pg-stock-'+g.id+'" type="number" min="0" value="'+(g.stock||0)+'"></label>'
     +'<label class="f" style="margin:0"><span>每人限兑</span><input id="pg-limit-'+g.id+'" type="number" min="0" value="'+(g.perLimit||0)+'"></label>'
     +'<button class="mini red" data-act="points-gift-del" data-id="'+g.id+'">删除</button></div>'}).join(""))}
function __fsp104617(__fsL104613){return ((__fsp104618(__fsL104613) + __fsp104731(__fsL104613)))}
function __fsp104616(__fsL104613){return ((__fsp104617(__fsL104613) + ('<div class="row" style="margin-bottom:12px"><button class="btn" data-act="points-gift-add">＋ 新建礼品</button></div>')))}
function __fsp104615(__fsL104613){return ((__fsp104616(__fsL104613) + ('<div class="row"><button class="btn pri" data-act="points-rule-save">保存积分规则</button>')))}
function __fsp104614(__fsL104613){return ((__fsp104615(__fsL104613) + ('<button class="btn" data-act="points-expire-clean">清理过期积分</button></div>')))}
function __fsc104732(__fsL104613){
ensureMemberCfg();
__fsL104613.h=((__fsp104614(__fsL104613) + ("</div></div></div>")));
return {__r:1,v:(__fsL104613.h)};
}
function memberPacksHtml(){var __fsL104613={__this:this,__args:arguments};var __hs=[__fsc104732];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104613);if(__o&&__o.__r)return __o.v}}
function __fsc104734(__fsL104733){
ensureMemberCfg();
__fsL104733.all=([]);
S.members.forEach(function(m){(m.cards||[]).forEach(function(c){
  __fsL104733.all.push({m:m,c:c})})});
__fsL104733.giftCards=(__fsL104733.all.filter(function(x){return x.c.kind==="礼品卡"}));
__fsL104733.h=('<div class="card" id="memberAssets" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员资产 · 券包 / 权益卡 / 礼品卡</h3>'
  +'<span class="badge">卡包共 '+__fsL104733.all.length+' 张</span>'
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
  +'<span class="muted">结账选卡核销</span></div>');
}
function __fsc104735(__fsL104733){
if(__fsL104733.all.length){
  __fsL104733.h+='<div style="overflow-x:auto;margin-top:16px"><table><tr><th>会员</th><th>卡种/卡名</th>'
   +"<th>权益</th><th>剩余次数</th><th>有效期至</th><th>状态</th><th>操作</th></tr>"
   +__fsL104733.all.slice(0,30).map(function(x){var c=x.c;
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
 else __fsL104733.h+='<p class="muted">暂无权益卡/礼品卡</p>';
return {__r:1,v:(__fsL104733.h+"</div>")};
}
function memberAssetsHtml(){var __fsL104733={__this:this,__args:arguments};var __hs=[__fsc104734,__fsc104735];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104733);if(__o&&__o.__r)return __o.v}}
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
