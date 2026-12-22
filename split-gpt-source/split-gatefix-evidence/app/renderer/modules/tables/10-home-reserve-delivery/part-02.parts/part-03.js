function vDelivery(){
 ensureDelivery();
 var D=S.delivery;
 var counts={};
 DL_STATUS.forEach(function(s){
  counts[s]=D.orders.filter(function(o){return o.status===s}).length});
 var todayOrders=D.orders.filter(function(o){return o.date===localToday()});
 var todayAmt=todayOrders.filter(function(o){
   return ["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0})
  .reduce(function(s,o){return s+dlOrderTotal(o)},0);
 var anyBound=DL_PLATFORMS.some(function(p){return D.platforms[p[0]].bound});
 var _dlPlat=window._dlPlat||"all";
 var h='<div class="hero hero-row" style="margin-bottom:14px">'
  +'<div class="h-store">外卖</div><div class="hero-stats">'
  +'<div><div class="v gold">'+counts["待接单"]+'</div><div class="l">待接单</div></div>'
  +'<div><div class="v">'+counts["制作中"]+'</div><div class="l">制作中</div></div>'
  +'<div><div class="v">'+counts["待取餐"]+'</div><div class="l">待取餐</div></div>'
  +'<div><div class="v">'+counts["配送中"]+'</div><div class="l">配送中</div></div>'
  +'<div><div class="v">'+money(todayAmt)+'</div><div class="l">今日外卖额</div></div>'
  +'<div><div class="v" style="font-size:17px">'
  +DL_PLATFORMS.map(function(p){var c=D.platforms[p[0]];
    return p[1].replace("外卖","")+(c.bound?"已绑定":"未绑定")}).join(" · ")
  +" · 自营"+((D.self||{}).on?"营业中":"已打烊")
  +'</div><div class="l">平台接单状态</div></div>'
  +"</div></div>";
 h+='<div class="card"><h3 style="margin:0 0 12px;font-size:19px">平台选择</h3><label class="f" style="max-width:320px"><span>平台</span>'
  +'<select id="dl-plat-sel" aria-label="平台选择">'
  +[["all","全部"],["meituan","美团"],["eleme","饿了么"],["jd","京东"],["self","自营"]]
   .map(function(p){return '<option value="'+p[0]+'"'
     +(_dlPlat===p[0]?" selected":"")+">"+p[1]+"</option>"}).join("")
  +"</select></label></div>";
 h+='<div class="cols dl-plat-cards">'
  +DL_PLATFORMS.filter(function(p){return _dlPlat==="all"||_dlPlat===p[0]}).map(function(p){
   var c=D.platforms[p[0]];
   return '<div class="card dl-plat-card" id="dlPlat-'+p[0]+'"><div class="row dl-plat-head">'
    +'<h3 style="margin:0;font-size:19px">'+p[1]+"</h3>"
    +'<span class="badge '+(c.bound?"b-free":"b-off")+'">'
    +(c.bound?"已绑定（本机记录）":"未绑定")+'</span>'
    +'<span class="badge '+(c.open?"b-free":"b-off")+'">'
    +(c.open?"营业中":"已打烊")+'</span>'
    +'<button class="btn dl-open-btn" data-act="dl-platform-open" data-id="'+p[0]+'">'
    +(c.open?"打烊":"开始营业")+"</button></div>"
    +'<div class="mp-form" style="margin-top:12px">'
    +'<label class="f"><span>门店ID</span><input id="dl-shopid-'+p[0]
    +'" aria-label="'+p[1]+'门店ID" value="'+esc(c.shopId)
    +'" placeholder="平台商家后台的门店ID"></label>'
    +'<label class="f"><span>门店名称</span><input id="dl-shopname-'+p[0]
    +'" aria-label="'+p[1]+'门店名称" value="'+esc(c.shopName)
    +'" placeholder="平台上的店名"></label></div>'
    +'<label class="row" style="gap:8px;margin:8px 0">'
    +'<input type="checkbox" id="dl-auto-'+p[0]+'"'+(c.autoAccept?" checked":"")
    +'> 自动接单（授权同步后生效）</label>'
    +'<div class="row" style="gap:8px">'
    +'<button class="btn pri" data-act="dl-bind-save" data-id="'+p[0]+'">保存绑定</button>'
    +(c.bound?'<button class="btn" data-act="dl-unbind" data-id="'+p[0]+'">解绑</button>':"")
    +"</div>"
    +'<p class="muted">平台授权未接通 · 订单不自动同步</p>'+"</div>"}).join("")
  +((_dlPlat==="all"||_dlPlat==="self")
   ?'<div class="card dl-plat-card" id="dlPlat-self"><div class="row dl-plat-head">'
    +'<h3 style="margin:0;font-size:19px">自营外卖</h3>'
    +'<span class="badge '+((D.self||{}).on?"b-free":"b-off")+'">'
    +((D.self||{}).on?"营业中":"已打烊")+'</span>'
    +'<button class="btn dl-open-btn" data-act="dl-self-open">'
    +((D.self||{}).on?"打烊":"开始营业")+"</button></div>"
    +'<p class="muted">接单渠道/聚合配送未绑定</p></div>'
   :"")
  +"</div>";
 h+='<div class="card" id="dlOrders"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖订单</h3><span class="grow"></span>'
  +'<button class="btn pri big" data-act="dl-order-open">＋ 手工录单</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap">'
  +DL_STATUS.concat(["全部"]).map(function(s){
    var n=s==="全部"?D.orders.length:counts[s];
    return '<button class="chip'+(dlTab===s?" on":"")
     +'" data-act="dl-tab" data-id="'+s+'">'+s+"（"+n+"）</button>"}).join("")
  +"</div>"
  +(function(){
    var list=D.orders.filter(function(o){
     return (dlTab==="全部"||o.status===dlTab)
      &&(_dlPlat==="all"||o.platform===_dlPlat)});
    return list.length?list.map(dlOrderCard).join("")
     :'<p class="muted">暂无'+dlTab+'订单</p>'})()
  +"</div>";
 var cats=(S.cats||[]).slice();
 var dishes=S.dishes.filter(function(d){
  return dlCat&&d.cat===dlCat});
 h+=(function(){var dp=(S.delivery&&S.delivery.printer)||{};
   return '<div class="card" id="dlPrinter"><h3 style="margin:0 0 12px;font-size:19px">外卖打印机</h3>'
    +'<div class="row" style="gap:10px;align-items:flex-end;flex-wrap:wrap">'
    +'<label class="f"><span>外卖单打印机</span><select id="dl-printer" aria-label="外卖单打印机">'
    +'<option value="">跟随默认打印机</option>'
    +(S.printers||[]).map(function(p){return '<option value="'+p.id+'"'
      +(dp.printerId===p.id?" selected":"")+'>'+esc(p.name)+'</option>'}).join("")
    +'</select></label>'
    +'<label class="f"><span>打印份数</span><input id="dl-printer-copies" type="number" min="1" max="5" value="'+(dp.copies||1)+'" style="width:80px"></label>'
    +'<label class="switch"><input type="checkbox" id="dl-printer-auto"'+(dp.auto!==false?" checked":"")+'> 接单自动打印</label>'
    +pickSelect("dl-auto-range","自动接单时段",[["","全天"],["06:00-22:00","06:00-22:00"],["09:00-22:00","09:00-22:00"],["10:00-21:00","10:00-21:00"],["10:30-14:00","午市 10:30-14:00"],["17:00-21:00","晚市 17:00-21:00"],["17:00-02:00","夜市 17:00-02:00"]],dp.autoRange||"")
    +'<label class="f"><span>自动接单单量上限</span><input id="dl-auto-max" type="number" min="0" value="'+(dp.autoMax||0)+'" style="width:80px"></label>'
    +'<label class="f"><span>超时自动拒单（分钟）</span><input id="dl-auto-reject" type="number" min="0" value="'+(dp.autoRejectMin||0)+'" style="width:80px"></label>'
    +'<label class="row" style="gap:8px"><input type="checkbox" id="dl-voice-new"'
    +(dp.voiceNew?" checked":"")+'> 新单语音播报</label>'
    +'<label class="row" style="gap:8px"><input type="checkbox" id="dl-soldout-sync"'
    +(dp.soldoutSync?" checked":"")+'> 沽清同步外卖</label>'
    +'<label class="f"><span>催单提醒（分钟）</span><input id="dl-urge-min" type="number" min="0" value="'+(dp.urgeMin||0)+'" style="width:80px"></label>'
    +'<label class="f"><span>提前出单（分钟）</span><input id="dl-print-ahead" type="number" min="0" value="'+(dp.printAheadMin||0)+'" style="width:80px"></label>'
    +'<button class="btn pri" data-act="dl-printer-save">保存</button>'
    +'</div></div>'})();
 h+=(function(){var binds=(S.delivery&&S.delivery.dishBinds)||[];
   return '<div class="card" id="dlBind"><h3 style="margin:0 0 12px;font-size:19px">外卖菜品绑定前台</h3>'
    +'<div class="row" style="gap:10px;align-items:flex-end;flex-wrap:wrap;max-width:100%">'
    +'<label class="f" style="flex:1 1 110px;min-width:100px;max-width:160px;box-sizing:border-box"><span>平台</span><select id="dl-bind-platform" style="width:100%;box-sizing:border-box" aria-label="平台">'
    +'<option value="美团">美团</option><option value="饿了么">饿了么</option><option value="京东">京东外卖</option></select></label>'
    +'<label class="f" style="flex:2 1 170px;min-width:150px;max-width:280px;box-sizing:border-box"><span>外卖菜品名</span><input id="dl-bind-name" aria-label="外卖菜品名" placeholder="平台上的菜名" style="width:100%;box-sizing:border-box"></label>'
    +'<label class="f" style="flex:2 1 180px;min-width:160px;max-width:300px;box-sizing:border-box"><span>绑定前台菜品</span><select id="dl-bind-dish" aria-label="绑定前台菜品" style="width:100%;box-sizing:border-box">'
    +S.dishes.map(function(d){return '<option value="'+d.id+'">'+esc(d.name)+'</option>'}).join("")
    +'</select></label>'
    +'<button class="btn pri" data-act="dl-bind-add" style="height:48px;flex:0 0 auto;white-space:nowrap;margin-bottom:14px">绑定</button>'
    +'<button class="btn" data-act="dl-bind-auto" style="height:48px;flex:0 0 auto;white-space:nowrap;margin-bottom:14px">一键按同名自动绑定</button></div>'
    +(binds.length?binds.map(function(b,i){var d=dishById(b.dishId);
       return '<div class="mp-row"><div class="mp-main"><b>'+esc(b.platform)+' · '+esc(b.name)
        +'</b><div class="muted">绑定前台：'+esc(d?d.name:"已删菜品")+'</div></div>'
        +'<button class="btn" data-act="dl-bind-del" data-id="'+i+'">解绑</button></div>'}).join("")
      :'<p class="muted">暂无绑定</p>')
    +'</div>'})();
 h+=(function(){var binds=(S.delivery&&S.delivery.dishBinds)||[];
   var names={};binds.forEach(function(b){names[b.name]=1});
   S.dishes.forEach(function(d){names[d.name]=1});
   var fails={};
   (S.delivery.orders||[]).forEach(function(o){(o.items||[]).forEach(function(i){
    if(!names[i.name])fails[i.name]=(fails[i.name]||0)+i.qty})});
   var fk=Object.keys(fails);
   return '<div class="card" id="dlFail"><h3 style="margin:0 0 12px;font-size:19px">接单匹配失败明细</h3>'
    +(fk.length?fk.map(function(n){return '<div class="mp-row"><div class="mp-main"><b>'
       +esc(n)+'</b><div class="muted">卖了 '+fails[n]+' 份 · 未绑前台菜品</div></div>'
       +'<button class="btn" data-act="dl-fail-bind" data-id="'+esc(n)+'">去绑定</button></div>'}).join("")
      :'<p class="muted">没有匹配失败的菜品。</p>')
    +'</div>'})();
 h+='<div class="card" id="dlDishes"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖菜品上下架 · 外卖价</h3>'
  +'<span class="muted">上架 '
  +S.dishes.filter(function(d){return d.deliveryOn!==false}).length
  +" / "+S.dishes.length+' 道</span><span class="grow"></span>'
  +'<button class="btn" data-act="dl-price-copy">外卖价全部按堂食价</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap"><b>先选分类</b>'
  +cats.map(function(cat){
    return '<button class="chip'+(dlCat===cat?" on":"")
     +'" data-act="dl-cat" data-id="'+esc(cat)+'">'+esc(cat)+(dlCat===cat?" ▾":" ▸")+"</button>"}).join("")
  +"</div>"
  +dishes.map(function(d){
    var on=d.deliveryOn!==false;
    var dp=d.deliveryPrice!=null?d.deliveryPrice:d.price;
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.name)+"</b> "
     +'<span class="badge '+(on?"b-free":"b-off")+'">'
     +(on?"外卖上架中":"外卖已下架")+'</span>'
     +'<div class="muted">'+esc(d.cat)+" · 堂食价 "+money(d.price)
     +" · 外卖价 "+money(dp)+"</div></div>"
     +'<input id="dl-price-'+d.id+'" type="number" step="0.5" min="0" '
     +'aria-label="'+esc(d.name)+'外卖价" value="'+dp+'" style="width:100px">'
     +'<button class="btn" data-act="dl-dish-price" data-id="'+d.id+'">保存外卖价</button>'
     +'<input id="dl-map-mt-'+d.id+'" aria-label="'+esc(d.name)+'美团菜品名" placeholder="美团菜品名/ID" value="'+esc((d.deliveryMap||{}).meituan||"")+'" style="width:140px">'
     +'<input id="dl-map-el-'+d.id+'" aria-label="'+esc(d.name)+'饿了么菜品名" placeholder="饿了么菜品名/ID" value="'+esc((d.deliveryMap||{}).eleme||"")+'" style="width:140px">'
     +'<input id="dl-map-jd-'+d.id+'" aria-label="'+esc(d.name)+'京东外卖菜品名" placeholder="京东外卖菜品名/ID" value="'+esc((d.deliveryMap||{}).jd||"")+'" style="width:140px">'
     +'<button class="btn" data-act="dl-dish-bind" data-id="'+d.id+'">绑定</button>'
     +'<button class="btn '+(on?"":"pri")+'" data-act="dl-dish-toggle" data-id="'
     +d.id+'">'+(on?"下架":"上架")+"</button></div>"}).join("")
  +"</div>";
 var rep=dlReportData();
 var repLabel={today:"今日","7":"近7天","30":"近30天",all:"全部"}[dlRepRange];
 h+='<div class="card" id="dlReport"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖报表</h3>'
  +'<span class="muted">'+repLabel+'</span><span class="grow"></span>'
  +'<button class="btn" data-act="dl-report-export">导出报表 Excel</button>'
  +'<button class="btn" data-act="dl-report-print">打印外卖报表</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap">'
  +[["today","今日"],["7","近7天"],["30","近30天"],["all","全部"]]
   .map(function(r){
    return '<button class="chip'+(dlRepRange===r[0]?" on":"")
     +'" data-act="dl-range" data-id="'+r[0]+'">'+r[1]+"</button>"}).join("")
  +"</div>"
  +'<div class="kpi">'
  +[["接单数",rep.done.length+" 单","共录入 "+rep.orders.length+" 单"],
    ["外卖额",money(rep.amt),"客单价 "+money(rep.avg)],
    ["退款",money(rep.refund),rep.refunded+" 单退款"],
    ["拒单",rep.rejected+" 单",""],
    ["净额",money(rep.amt-rep.refund),"外卖额减退款"]]
   .map(function(x){
    return '<div class="card"><div class="l">'+x[0]+'</div><div class="v">'
     +x[1]+'</div><div class="s">'+x[2]+"</div></div>"}).join("")
  +"</div>"
  +'<table style="margin-top:14px"><tr><th>平台</th><th>接单</th><th>外卖额</th><th>退款</th><th>拒单</th></tr>'
  +rep.byPlatform.filter(function(p){return _dlPlat==="all"||p.name.indexOf({meituan:"美团",eleme:"饿了么",jd:"京东"}[_dlPlat]||"\u0000")===0}).map(function(p){
    return "<tr><td><b>"+p.name+"</b></td><td>"+p.n
     +' 单</td><td class="money">'+money(p.amt)
     +'</td><td class="money">'+money(p.refund)+"</td><td>"
     +p.rejected+" 单</td></tr>"}).join("")
  +"</table>"
  +(rep.top.length?'<h3 style="margin-top:20px">外卖菜品销量</h3>'
   +'<table><tr><th>菜品</th><th>销量</th><th>销售额</th></tr>'
   +rep.top.map(function(d,i){
     return "<tr><td><b>"+(i+1)+". "+esc(d.name)+"</b></td><td>"+d.qty
      +' 份</td><td class="money">'+money(d.amt)+"</td></tr>"}).join("")
   +"</table>":'<p class="muted">'+repLabel+"暂无外卖销量</p>")
  +"</div>";
 return h+((_dlPlat==="all"||_dlPlat==="self")?selfDeliveryHtml():"")}
