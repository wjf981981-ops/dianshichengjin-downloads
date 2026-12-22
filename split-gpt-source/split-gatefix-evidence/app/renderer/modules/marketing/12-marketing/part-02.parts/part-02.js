 /* 活动列表 */
 h+='<div class="card" id="mktList" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">活动列表</h3>'
  +'<span class="badge b-free">已启用 '+S.promos.filter(function(p){return p.on}).length+' 个 · 进行中 '+onPromos.length+' 个</span>'
  +'<span class="badge b-gray">已关闭 '+S.promos.filter(function(p){return !p.on}).length+' 个</span>'
  +'<span class="muted">共 '+S.promos.length+' 个</span>'
  +'<span class="grow"></span>'+bulkBtn("promo")+'<button class="btn pri big" data-act="promo-focus">＋ 新建活动</button></div>'
  +'<div class="row" style="margin-top:14px;flex-wrap:wrap">'
  +["全部"].concat(PROMO_CATS).map(function(cat){
    return '<button class="chip'+(mktFilterCat===cat?" on":"")
     +'" data-act="promo-filter-cat" data-id="'+cat+'">'
     +(cat==="全部"?"全部分类":cat)
     +(cat==="全部"?"":" "+S.promos.filter(function(p){return promoCat(p)===cat}).length)
     +"</button>"}).join("")
  +'<span style="width:14px"></span>'
  +["全部","已启用","已关闭","进行中"].map(function(st){
    return '<button class="chip'+(mktFilterStatus===st?" on":"")
     +'" data-act="promo-filter-status" data-id="'+st+'">'
     +(st==="全部"?"全部状态":st)+"</button>"}).join("")
  +"</div>"
  +'<div class="promo-grid" style="margin-top:16px">'
  +(function(){var shown=S.promos.filter(function(p){
     if(mktFilterCat!=="全部"&&promoCat(p)!==mktFilterCat)return false;
     if(mktFilterStatus==="已启用"&&!p.on)return false;
     if(mktFilterStatus==="已关闭"&&p.on)return false;
     if(mktFilterStatus==="进行中"&&!promoActiveNow(p))return false;
     return true});
    if(!shown.length)return '<p class="muted">这个分类下暂无活动，点下面活动模板一键创建。</p>';
    return shown.map(function(p){var active=promoActiveNow(p),pst=promoState(p);
    var budgetPct=p.budget?Math.min(100,Math.round((p.used*(p.amount||10))/p.budget*100)):0;
    return '<div class="promo-card"'+(p.on?"":' style="opacity:.62"')+'><div class="row" style="align-items:flex-start">'
     +'<div class="grow"><b style="font-size:17px">'+esc(p.name)+'</b>'
     +'<div class="mp-meta"><span class="badge">'+esc(promoCat(p))+'</span>'
     +'<span class="badge">'+esc(p.type)+'</span>'
     +'<span class="badge '+pst.cls+'">'+pst.label+"</span></div>"
     +'<div class="muted" style="font-size:13px;margin-top:2px">'+esc(pst.reason)+"</div></div>"
     +mktSwitchHtml(p.on,"promo-toggle",p.id)+"</div>"
     +'<p class="muted" style="margin:0">'+esc(promoRuleShort(p))+"</p>"
     +'<div class="info-grid" style="margin:12px 0 4px">'
     +'<div><div class="l">参与次数</div><div class="v">'+(p.used||0)+'</div></div>'
     +'<div><div class="l">领取/发放</div><div class="v">'+(p.claimed||0)+'</div></div>'
     +'<div><div class="l">售卖</div><div class="v">'+(p.sold||0)+'</div></div>'
     +'<div><div class="l">累计让利</div><div class="v">'+money(p.discountTotal||0)+'</div></div>'
     +'<div><div class="l">带动营收</div><div class="v">'+money(p.revenue||0)+'</div></div>'
     +'<div><div class="l">剩余限量</div><div class="v">'+(promoStockLeft(p)===null?"不限":promoStockLeft(p))+'</div></div>'
     +'<div><div class="l">活动预算</div><div class="v">'+(p.budget?money(p.budget):"不限")+"</div></div></div>"
     +(p.budget?'<div class="occ-track"><div class="occ-fill" style="width:'+budgetPct+'%"></div></div>'
       +'<div class="muted" style="margin-top:5px">预算已用约 '+budgetPct+"%</div>":"")
     +'<div class="row" style="margin-top:12px">'

     +promoActionBtn(p)
     +'<button class="btn" data-act="promo-edit" data-id="'+p.id+'">编辑</button>'
     +'<button class="btn" data-act="promo-copy" data-id="'+p.id+'">复制活动</button>'
     +'<button class="btn" data-act="promo-copy-text" data-id="'+p.id+'">复制内容</button>'
     +'<button class="btn" data-act="promo-poster" data-id="'+p.id+'">海报文案</button>'
     +'<button class="mini red" data-act="promo-del" data-id="'+p.id+'">删除</button>'
     +"</div></div>"}).join("")})()
  +"</div></div>";
 /* 新建/编辑活动 */
 var ep=S.promos.filter(function(p){return p.id===promoEditId})[0]
  ||promoDraft||{};
 h+='<div class="card" id="mktNew" style="scroll-margin-top:175px"><h3>'
  +(promoEditId?"编辑活动 · "+esc(ep.name||"")
    :promoDraft?"复制活动 · 改好保存":"新建活动")+"</h3>"
  +promoFormHtml(ep)
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="promo-add">'
  +(promoEditId?"保存活动修改":promoDraft?"保存复制的活动":"新建并启用活动")+"</button>"
  +((promoEditId||promoDraft)?'<button class="btn big" data-act="promo-new-reset">取消</button>':"")
  +'</div></div>';
 /* 活动模板 */
 h+='<div class="card" id="mktTpl" style="scroll-margin-top:175px"><h3>活动模板 · '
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
 /* 优惠券 */
 h+='<div class="card" id="mktCoupon" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">优惠券</h3>'
  +'<span class="badge b-free">已启用 '+S.coupons.filter(function(c){return c.on}).length+' 种</span>'
  +'<span class="badge b-gray">已关闭 '+S.coupons.filter(function(c){return !c.on}).length+' 种</span>'
  +'<span class="badge">库存 '+couponStock+' 张</span>'
  +'<span class="grow"></span>'+bulkBtn("coupon")+'<button class="btn pri big" data-act="coupon-focus">＋ 新建优惠券</button></div>'
  +''
  +S.coupons.map(function(c){var rate=c.issued?Math.round(c.used/c.issued*100):0;
    return '<div class="mp-row"'+(c.on?"":' style="opacity:.62"')+'><div class="mp-main"><b>'+esc(c.name)+"</b>"
     +'<div class="mp-meta"><span class="badge">'+esc(c.type)+"</span>"
     +'<span class="badge">'+(c.threshold?"满"+c.threshold+"减"+c.amount:"无门槛减"+c.amount)+"</span>"
     +'<span class="badge">有效期'+c.days+"天</span>"
     +'<span class="badge">库存 '+c.stock+" 张</span>"
     +'<span class="badge">已发 '+c.issued+" · 已用 "+c.used+" · 核销率 "+rate+"%</span>"
     +'<span class="badge '+(c.on?"b-free":"b-gray")+'">'+(c.on?"已启用":"已关闭")+"</span>"
     +(c.dishName?'<span class="badge">'+esc(c.dishName)+"</span>":"")
     +(c.cat?'<span class="badge">'+esc(c.cat)+"</span>":"")
     +(c.channels?'<span class="badge">'+esc(c.channels)+"</span>":"")
     +(c.level&&c.level!=="全部会员"?'<span class="badge">仅'+esc(c.level)+"</span>":"")
     +(c.price?'<span class="badge">售价'+money(c.price)+"</span>":"")
     +(c.grabStart?'<span class="badge">'+esc(c.grabStart)+"开抢</span>":"")
     +(c.desc?'<span class="badge">'+esc(c.desc)+"</span>":"")+"</div>"
     +(c.on?"":'<div class="muted" style="font-size:13px">已关闭：不能发券，已发出的结账也不能用</div>')
     +"</div>"
     +mktSwitchHtml(c.on,"coupon-toggle",c.id)
     +'<button class="btn" data-act="coupon-issue" data-id="'+c.id+'"'+(c.on?"":" disabled")+'>发给全部会员</button>'
     +'<button class="btn" data-act="coupon-issue-level" data-id="'+c.id+'"'+(c.on?"":" disabled")+'>按等级发</button>'
     +'<button class="btn" data-act="coupon-issue-target" data-id="'+c.id+'"'+(c.on?"":" disabled")+'>指定会员发</button>'
     +'<button class="btn" data-act="coupon-qr" data-id="'+c.id+'">扫码领券</button>'
     +'<button class="btn" data-act="coupon-edit" data-id="'+c.id+'">编辑</button>'
     +'<button class="btn" data-act="coupon-restock" data-id="'+c.id+'">补库存+100</button>'
     +'<button class="btn" data-act="coupon-copy" data-id="'+c.id+'">复制优惠券</button>'
     +'<button class="btn" data-act="coupon-copy-text" data-id="'+c.id+'">复制内容</button>'
     +'<button class="mini red" data-act="coupon-del" data-id="'+c.id+'">删除</button></div>'}).join("")
  +'<div class="mp-form" style="margin-top:16px">'
  +(function(){window._cd=couponDraft||{};return ""})()
  +'<label class="f wide"><span>券名</span><input id="cp-name" placeholder="如 满100减15" value="'+esc((couponDraft||{}).name||"")+'"></label>'
  +'<label class="f"><span>券类型</span><select id="cp-type">'
  +["满减券","菜品券","代金券","礼品券","折扣券","兑换券","新客券","生日券","外卖券","团购券","现金券"].map(function(t){
    return "<option"+((couponDraft||{}).type===t?" selected":"")+">"+t+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>可用会员等级</span><select id="cp-level">'
  +["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name}))
    .map(function(t){return "<option"+(((couponDraft||{}).level||"全部会员")===t
     ?" selected":"")+">"+esc(t)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>使用门槛</span><input id="cp-th" type="number" placeholder="如 100" value="'+((couponDraft||{}).threshold!=null?(couponDraft||{}).threshold:"")+'"></label>'
  +'<label class="f"><span>抵扣金额（元）</span><input id="cp-amt" type="number" placeholder="如 15" value="'+((couponDraft||{}).amount!=null?(couponDraft||{}).amount:"")+'"></label>'
  +'<label class="f"><span>发行库存（张）</span><input id="cp-stock" type="number" placeholder="如 200" value="'+((couponDraft||{}).stock!=null?(couponDraft||{}).stock:"")+'"></label>'
  +'<label class="f"><span>有效期（天）</span><input id="cp-days" type="number" placeholder="如 30" value="'+((couponDraft||{}).days!=null?(couponDraft||{}).days:"")+'"></label>'
  +'<label class="f"><span>每人限领（张）</span><input id="cp-limit" type="number" placeholder="如 1" value="'+((couponDraft||{}).perLimit!=null?(couponDraft||{}).perLimit:"")+'"></label>'
  +'<label class="f"><span>折扣率（折，折扣券填）</span><input id="cp-rate" type="number" step="0.1" value="'+((couponDraft||{}).discountRate||0)+'"></label>'
  +'<label class="f"><span>最高抵扣（元，0不限）</span><input id="cp-maxoff" type="number" value="'+((couponDraft||{}).maxOff||0)+'"></label>'
  +'<label class="f"><span>适用菜品（菜品券选）</span><select id="cp-dish"><option value="">不限菜品</option>'
  +S.dishes.map(function(d){return '<option value="'+d.id+'"'
    +((couponDraft||{}).dishId===d.id?" selected":"")+'>'+esc(d.name)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>适用分类</span><select id="cp-cat"><option value="">全部分类</option>'
  +Array.from(new Set(S.dishes.map(function(d){return d.cat}).filter(Boolean)))
    .map(function(x){return "<option"+((couponDraft||{}).cat===x?" selected":"")
     +">"+esc(x)+"</option>"}).join("")+"</select></label>"
  +multiPickHtml("cp-chan-pick","适用渠道",["堂食","外卖","自提"],
    ((couponDraft||{}).channels?(couponDraft||{}).channels.split(",")
     :["堂食","外卖","自提"]),'<span style="display:none">'
    +["堂食","外卖","自提"].map(function(x){
      return '<input type="checkbox" class="cp-chan" value="'+x+'"'
       +(!(couponDraft||{}).channels
         ||(couponDraft||{}).channels.split(",").indexOf(x)>=0?" checked":"")
       +'>'}).join("")
    +"</span>")
  +'<label class="f"><span>可用时段起</span><input id="cp-tfrom" type="time" value="'+esc((couponDraft||{}).timeFrom||"")+'"></label>'
  +'<label class="f"><span>可用时段止</span><input id="cp-tto" type="time" value="'+esc((couponDraft||{}).timeTo||"")+'"></label>'
  +multiPickHtml("cp-wd-pick","可用星期",
    [["1","周一"],["2","周二"],["3","周三"],["4","周四"],["5","周五"],["6","周六"],["0","周日"]],
    ((couponDraft||{}).weekdays?(couponDraft||{}).weekdays.split(",")
     :["1","2","3","4","5","6","0"]),'<span style="display:none">'
    +[["1"],["2"],["3"],["4"],["5"],["6"],["0"]].map(function(x){
      return '<input type="checkbox" class="cp-wd" value="'+x[0]+'"'
       +(!(couponDraft||{}).weekdays
         ||(couponDraft||{}).weekdays.split(",").indexOf(x[0])>=0?" checked":"")
       +'>'}).join("")
    +"</span>",true)
  +'<label class="f"><span>每单限用（张）</span><input id="cp-perorder" type="number" value="'+((couponDraft||{}).perOrderLimit||0)+'"></label>'
  +'<label class="f"><span>领取后几天生效</span><input id="cp-delay" type="number" value="'+((couponDraft||{}).delayDays||0)+'"></label>'
  +'<label class="f"><span>过期前提醒（天）</span><input id="cp-remind" type="number" value="'+((couponDraft||{}).expireRemindDays||0)+'"></label>'
  +'<label class="f"><span>同手机号限领（张）</span><input id="cp-phonelimit" type="number" value="'+((couponDraft||{}).phoneLimit||0)+'"></label>'
  +'<label class="f"><span>售价（元，付费买券填）</span><input id="cp-price" type="number" value="'+((couponDraft||{}).price||0)+'"></label>'
  +'<label class="f"><span>限时抢券开抢时间</span><input id="cp-grab" type="datetime-local" value="'+esc((couponDraft||{}).grabStart||"")+'"></label>'
  +'<label class="f"><span>抢券每日限量（0不限）</span><input id="cp-grablimit" type="number" value="'+((couponDraft||{}).grabDailyLimit||0)+'"></label>'
  +'<label class="f wide"><span>使用说明</span><input id="cp-desc" placeholder="" value="'+esc((couponDraft||{}).desc||"")+'"></label>'
  +"</div>"
  +'<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="cp-stack"'+((couponDraft||{}).stackable===false?"":" checked")+'> 可与其他优惠叠加</label>'
  +'<label class="switch"><input type="checkbox" id="cp-refund"'+((couponDraft||{}).refundReturn===false?"":" checked")+'> 退款退券</label>'
  +'<label class="switch"><input type="checkbox" id="cp-transfer"'+((couponDraft||{}).transferable?" checked":"")+'> 可转赠</label>'
  +'<label class="switch"><input type="checkbox" id="cp-on"'+((couponDraft||{}).on?" checked":"")+'> 新建后立即启用</label></div>'
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="coupon-add">'
  +(couponDraft?(couponDraft._editId?"保存修改":"保存复制的优惠券"):"新建优惠券")+'</button>'
  +(couponDraft?'<button class="btn big" data-act="coupon-copy-cancel">'
    +(couponDraft._editId?"取消编辑":"取消复制")+'</button>':"")+'</div>'
  +'<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--line)">'
  +'<h3 style="margin:0 0 6px;font-size:18px">会员优惠券导入</h3>'
  +'<p class="muted">按手机号或会员卡号把券发到会员账户（二选一填一项即可）；找不到会员的行跳过并列出，重复导入默认跳过（预览里可改照样发）。同手机号多个会员时发给先查到的那个；手机号和卡号都填时必须对应同一会员。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px"><b>选已有优惠券发名单</b>'
  +'<select id="cimp-tpl" aria-label="选已有优惠券">'
  +(S.coupons.length?S.coupons.map(function(c){
     return '<option value="'+c.id+'">'+esc(c.type)+" · "+esc(c.name)
      +"（库存 "+(c.stock||0)+(c.on?"":" · 已关闭")+"）</option>"}).join("")
    :'<option value="">暂无优惠券，先新建</option>')
  +'</select>'
  +'<button class="btn" data-act="coupon-phones-template">下载名单模板 CSV</button>'
  +'<button class="btn teal" data-act="coupon-phones-template-xlsx">下载名单模板 Excel</button>'
  +'<label class="btn pri big">导入手机号/卡号名单（Excel/CSV）'
  +'<input type="file" id="coupon-phones-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px"><b>逐行填券信息导入</b>'
  +'<span class="muted">手机号或会员卡号二选一必填，并填优惠券名称；类型/面额/门槛/有效期至/张数选填，券名与已有券相同且不填面额时按已有券规则发。</span>'
  +'<button class="btn" data-act="coupon-import-template">下载模板 CSV</button>'
  +'<button class="btn teal" data-act="coupon-import-template-xlsx">下载模板 Excel</button>'
  +'<label class="btn pri big">导入会员优惠券（Excel/CSV）'
  +'<input type="file" id="member-coupon-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>'
  +'</div></div>';

