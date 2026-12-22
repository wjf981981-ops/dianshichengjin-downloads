function dlOrderCard(o){
 var acts="";
 if(o.status==="待接单")
  acts='<button class="btn pri big" data-act="dl-accept" data-id="'+o.id+'">接单</button>'
   +'<button class="btn red" data-act="dl-reject" data-id="'+o.id+'">拒单</button>';
 else if(o.status==="制作中")
  acts='<button class="btn pri big" data-act="dl-ready" data-id="'+o.id+'">制作完成 · 待取餐</button>';
 else if(o.status==="待取餐")
  acts='<button class="btn pri big" data-act="dl-pickup" data-id="'+o.id+'">骑手已取餐</button>';
 else if(o.status==="配送中")
  acts='<button class="btn pri big" data-act="dl-delivered" data-id="'+o.id+'">已送达</button>';
 if(["已拒单","已退款"].indexOf(o.status)<0)
  acts+='<button class="btn" data-act="dl-refund" data-id="'+o.id+'">退款</button>';
 acts+='<button class="btn" data-act="dl-print" data-id="'+o.id+'">打印外卖单</button>';
 return '<div class="card" style="margin-bottom:14px">'
  +'<div class="row"><b style="font-size:18px">'+esc(dlPlatformName(o.platform))
  +" · "+esc(o.no)+'</b><span class="badge '
  +(o.status==="待接单"?"b-busy":o.status==="已送达"?"b-free"
   :o.status==="已拒单"||o.status==="已退款"?"b-off":"b-res")+'">'
  +o.status+'</span><span class="muted">'+esc(o.date)+" "+esc(o.time)
  +" · "+esc(o.source||"手工录单")+'</span><span class="grow"></span>'
  +'<b class="money" style="font-size:20px">'+money(dlOrderTotal(o))+"</b></div>"
  +'<p style="margin:10px 0 4px"><b>'+esc(o.customer||"客人")+"</b> "
  +esc(maskPhone(o.phone||""))+"<br>"+esc(o.address||"")+"</p>"
  +'<p class="muted" style="margin:4px 0">'
  +(o.items||[]).map(function(i){
    return esc(i.name)+" ×"+i.qty+" "+money(i.price*i.qty)}).join(" · ")
  +" · 配送费 "+money(o.deliveryFee||0)
  +(o.note?" · 备注 "+esc(o.note):"")+"</p>"
  +(o.rider?'<p style="margin:4px 0">骑手 '+esc(o.rider)+" "+esc(o.riderPhone||"")+"</p>":"")
  +(o.rejectReason?'<p class="muted" style="margin:4px 0">拒单原因 '+esc(o.rejectReason)+"</p>":"")
  +((o.refundAmt||0)>0?'<p style="margin:4px 0;color:#c93b32">已退款 '
    +money(o.refundAmt)+(o.refundReason?" · "+esc(o.refundReason):"")+"</p>":"")
  +'<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">'+acts+"</div></div>"}
function __fsc107622(__fsL107621){
__fsL107621.sel=function sel(id,label,opts,val){
  return '<label class="f"><span>'+label+'</span><select id="'+id+'">'
   +opts.map(function(o){return '<option'+(val===o?" selected":"")+">"+o+"</option>"}).join("")
   +"</select></label>"};
__fsL107621.num=function num(id,label,val){
  return '<label class="f"><span>'+label+'</span><input id="'+id
   +'" type="number" value="'+(val==null?"":val)+'"></label>'};
__fsL107621.txt=function txt(id,label,val,ph){
  return '<label class="f"><span>'+label+'</span><input id="'+id+'" value="'
   +esc(val||"")+'" placeholder="'+(ph||"")+'"></label>'};
__fsL107621.sw=function sw(id,label,on){
  return '<label class="switch"><input type="checkbox" id="'+id+'"'
   +(on?" checked":"")+"> "+label+"</label>"};
}
function __fsp107637(__fsL107621){return ('<div class="card" id="dlSelf"><div class="row dl-plat-head"><h3 style="margin:0;font-size:19px">自营外卖</h3>'
  +'<span class="badge '+(__fsL107621.sd.on?"b-free":"b-gray")+'">'+(__fsL107621.sd.on?"营业中":"已打烊")+"</span>"
  +'<button class="btn dl-open-btn" data-act="dl-self-open">'+(__fsL107621.sd.on?"打烊":"开始营业")+'</button></div>'
  +'<p class="muted">接单渠道/聚合配送未绑定</p>'
  +'<div class="mp-form" style="margin-top:12px">'
  +__fsL107621.sel("sd-channel","接单渠道",["微信小程序","抖音","支付宝","公众号"],__fsL107621.sd.channel||"微信小程序")
  +__fsL107621.sel("sd-provider","配送服务商",["顺丰同城","闪送","达达","美团配送","蜂鸟","UU跑腿"],__fsL107621.sd.provider||"顺丰同城")
  +__fsL107621.sel("sd-mode","配送方式",["自配送","聚合配送"],__fsL107621.sd.mode||"自配送")
  +__fsL107621.sel("sd-range-type","配送范围",["半径","区域"],__fsL107621.sd.rangeType||"半径")
  +__fsL107621.num("sd-range","配送半径（公里）",__fsL107621.sd.rangeKm||5)
  +__fsL107621.txt("sd-area","配送区域",__fsL107621.sd.area,"如 铁东区/铁西区")
  +__fsL107621.sel("sd-fee-type","配送费方式",["固定","阶梯"],__fsL107621.sd.feeType||"固定")
  +__fsL107621.num("sd-fee","配送费（元）",__fsL107621.sd.fee||5)
  +__fsL107621.txt("sd-fee-tier","阶梯配送费",__fsL107621.sd.feeTier,"如 3公里5元/5公里8元")
  +__fsL107621.num("sd-min","起送价（元）",__fsL107621.sd.minAmt||20)
  +__fsL107621.num("sd-free","满额免配送费（元，0不免）",__fsL107621.sd.freeAmt||0)
  +__fsL107621.num("sd-pack","餐盒费（元/单）",__fsL107621.sd.packFee||0)
  +__fsL107621.txt("sd-hours","接单时段",__fsL107621.sd.hours||"09:00-22:00")
  +__fsL107621.num("sd-eta","预计送达（分钟）",__fsL107621.sd.etaMin||40)
  +__fsL107621.txt("sd-notice","门店公告",__fsL107621.sd.notice,"如 今日满30免配送费"))}
function __fsp107638(__fsL107621){return (__fsL107621.txt("sd-seq-prefix","流水号/取单号前缀",__fsL107621.sd.seqPrefix||"WM"))}
function __fsp107636(__fsL107621){return ((__fsp107637(__fsL107621) + __fsp107638(__fsL107621)))}
function __fsp107639(__fsL107621){return (__fsL107621.num("sd-reject-min","超时自动拒单（分钟，0关）",__fsL107621.sd.rejectMin||0))}
function __fsp107635(__fsL107621){return ((__fsp107636(__fsL107621) + __fsp107639(__fsL107621)))}
function __fsp107640(__fsL107621){return (__fsL107621.num("sd-ahead-min","提前出单提醒（分钟）",__fsL107621.sd.aheadMin||0))}
function __fsp107634(__fsL107621){return ((__fsp107635(__fsL107621) + __fsp107640(__fsL107621)))}
function __fsp107641(__fsL107621){return (__fsL107621.sel("sd-print","打印设置",["接单自动打印","手动打印","不打印"],__fsL107621.sd.printMode||"接单自动打印"))}
function __fsp107633(__fsL107621){return ((__fsp107634(__fsL107621) + __fsp107641(__fsL107621)))}
function __fsp107632(__fsL107621){return ((__fsp107633(__fsL107621) + ("</div>")))}
function __fsp107631(__fsL107621){return ((__fsp107632(__fsL107621) + ('<div class="row" style="gap:10px;margin-top:10px;flex-wrap:wrap"><b>接单星期</b>')))}
function __fsp107630(__fsL107621){return ((__fsp107631(__fsL107621) + (["一","二","三","四","五","六","日"].map(function(d){
     return '<label class="switch"><input type="checkbox" class="sd-week" value="'+d+'"'
      +(__fsL107621.week.indexOf(d)>=0?" checked":"")+"> 周"+d+"</label>"}).join(""))))}
function __fsp107629(__fsL107621){return ((__fsp107630(__fsL107621) + ("</div>")))}
function __fsp107628(__fsL107621){return ((__fsp107629(__fsL107621) + ('<div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">')))}
function __fsp107627(__fsL107621){return ((__fsp107628(__fsL107621) + (__fsL107621.sw("sd-on","营业开关（开启自营外卖）",__fsL107621.sd.on))))}
function __fsp107626(__fsL107621){return ((__fsp107627(__fsL107621) + (__fsL107621.sw("sd-pickup","到店自取",__fsL107621.sd.pickup!==false))))}
function __fsp107625(__fsL107621){return ((__fsp107626(__fsL107621) + (__fsL107621.sw("sd-preorder","预订单",__fsL107621.sd.preorder))))}
function __fsp107624(__fsL107621){return ((__fsp107625(__fsL107621) + (__fsL107621.sw("sd-auto","自动接单",__fsL107621.sd.autoAccept))))}
function __fsp107623(__fsL107621){return ((__fsp107624(__fsL107621) + ("</div>")))}
function __fsc107642(__fsL107621){
ensureDelivery();
__fsL107621.sd=(S.delivery.self||{});
__fsL107621.week=(__fsL107621.sd.weekDays||["一","二","三","四","五","六","日"]);
return {__r:1,v:((__fsp107623(__fsL107621) + ('<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="self-delivery-save">保存配送设置</button></div></div>')))};
}
function selfDeliveryHtml(){var __fsL107621={__this:this,__args:arguments};var __hs=[__fsc107622,__fsc107642];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107621);if(__o&&__o.__r)return __o.v}}
function __fsc4883(L){
ensureDelivery();
L.D=(S.delivery);
L.counts=({});
DL_STATUS.forEach(function(s){
  L.counts[s]=L.D.orders.filter(function(o){return o.status===s}).length});
L.todayOrders=(L.D.orders.filter(function(o){return o.date===localToday()}));
L.todayAmt=(L.todayOrders.filter(function(o){
   return ["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0})
  .reduce(function(s,o){return s+dlOrderTotal(o)},0));
L.anyBound=(DL_PLATFORMS.some(function(p){return L.D.platforms[p[0]].bound}));
L._dlPlat=(window._dlPlat||"all");
L.h=('<div class="hero hero-row" style="margin-bottom:14px">'
  +'<div class="h-store">外卖</div><div class="hero-stats">'
  +'<div><div class="v gold">'+L.counts["待接单"]+'</div><div class="l">待接单</div></div>'
  +'<div><div class="v">'+L.counts["制作中"]+'</div><div class="l">制作中</div></div>'
  +'<div><div class="v">'+L.counts["待取餐"]+'</div><div class="l">待取餐</div></div>'
  +'<div><div class="v">'+L.counts["配送中"]+'</div><div class="l">配送中</div></div>'
  +'<div><div class="v">'+money(L.todayAmt)+'</div><div class="l">今日外卖额</div></div>'
  +'<div><div class="v" style="font-size:17px">'
  +DL_PLATFORMS.map(function(p){var c=L.D.platforms[p[0]];
    return p[1].replace("外卖","")+(c.bound?"已绑定":"未绑定")}).join(" · ")
  +" · 自营"+((L.D.self||{}).on?"营业中":"已打烊")
  +'</div><div class="l">平台接单状态</div></div>'
  +"</div></div>");
L.h+='<div class="card"><h3 style="margin:0 0 12px;font-size:19px">平台选择</h3><label class="f" style="max-width:320px"><span>平台</span>'
  +'<select id="dl-plat-sel" aria-label="平台选择">'
  +[["all","全部"],["meituan","美团"],["eleme","饿了么"],["jd","京东"],["self","自营"]]
   .map(function(p){return '<option value="'+p[0]+'"'
     +(L._dlPlat===p[0]?" selected":"")+">"+p[1]+"</option>"}).join("")
  +"</select></label></div>";
L.h+='<div class="cols dl-plat-cards">'
  +DL_PLATFORMS.filter(function(p){return L._dlPlat==="all"||L._dlPlat===p[0]}).map(function(p){
   var c=L.D.platforms[p[0]];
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
  +((L._dlPlat==="all"||L._dlPlat==="self")
   ?'<div class="card dl-plat-card" id="dlPlat-self"><div class="row dl-plat-head">'
    +'<h3 style="margin:0;font-size:19px">自营外卖</h3>'
    +'<span class="badge '+((L.D.self||{}).on?"b-free":"b-off")+'">'
    +((L.D.self||{}).on?"营业中":"已打烊")+'</span>'
    +'<button class="btn dl-open-btn" data-act="dl-self-open">'
    +((L.D.self||{}).on?"打烊":"开始营业")+"</button></div>"
    +'<p class="muted">接单渠道/聚合配送未绑定</p></div>'
   :"")
  +"</div>";
L.h+='<div class="card" id="dlOrders"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖订单</h3><span class="grow"></span>'
  +'<button class="btn pri big" data-act="dl-order-open">＋ 手工录单</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap">'
  +DL_STATUS.concat(["全部"]).map(function(s){
    var n=s==="全部"?L.D.orders.length:L.counts[s];
    return '<button class="chip'+(dlTab===s?" on":"")
     +'" data-act="dl-tab" data-id="'+s+'">'+s+"（"+n+"）</button>"}).join("")
  +"</div>"
  +(function(){
    var list=L.D.orders.filter(function(o){
     return (dlTab==="全部"||o.status===dlTab)
      &&(L._dlPlat==="all"||o.platform===L._dlPlat)});
    return list.length?list.map(dlOrderCard).join("")
     :'<p class="muted">暂无'+dlTab+'订单</p>'})()
  +"</div>";
L.cats=((S.cats||[]).slice());
L.dishes=(S.dishes.filter(function(d){
  return dlCat&&d.cat===dlCat}));
}
function __fsc4884(L){
L.h+=(function(){var dp=(S.delivery&&S.delivery.printer)||{};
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
L.h+=(function(){var binds=(S.delivery&&S.delivery.dishBinds)||[];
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
}
function __fsc4885(L){
L.h+=(function(){var binds=(S.delivery&&S.delivery.dishBinds)||[];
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
L.h+='<div class="card" id="dlDishes"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖菜品上下架 · 外卖价</h3>'
  +'<span class="muted">上架 '
  +S.dishes.filter(function(d){return d.deliveryOn!==false}).length
  +" / "+S.dishes.length+' 道</span><span class="grow"></span>'
  +'<button class="btn" data-act="dl-price-copy">外卖价全部按堂食价</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap"><b>先选分类</b>'
  +L.cats.map(function(cat){
    return '<button class="chip'+(dlCat===cat?" on":"")
     +'" data-act="dl-cat" data-id="'+esc(cat)+'">'+esc(cat)+(dlCat===cat?" ▾":" ▸")+"</button>"}).join("")
  +"</div>"
  +L.dishes.map(function(d){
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
L.rep=(dlReportData());
L.repLabel=({today:"今日","7":"近7天","30":"近30天",all:"全部"}[dlRepRange]);
}
function __fsc4886(L){
L.h+='<div class="card" id="dlReport"><div class="row">'
  +'<h3 style="margin:0;font-size:19px">外卖报表</h3>'
  +'<span class="muted">'+L.repLabel+'</span><span class="grow"></span>'
  +'<button class="btn" data-act="dl-report-export">导出报表 Excel</button>'
  +'<button class="btn" data-act="dl-report-print">打印外卖报表</button></div>'
  +'<div class="row" style="margin:14px 0;gap:8px;flex-wrap:wrap">'
  +[["today","今日"],["7","近7天"],["30","近30天"],["all","全部"]]
   .map(function(r){
    return '<button class="chip'+(dlRepRange===r[0]?" on":"")
     +'" data-act="dl-range" data-id="'+r[0]+'">'+r[1]+"</button>"}).join("")
  +"</div>"
  +'<div class="kpi">'
  +[["接单数",L.rep.done.length+" 单","共录入 "+L.rep.orders.length+" 单"],
    ["外卖额",money(L.rep.amt),"客单价 "+money(L.rep.avg)],
    ["退款",money(L.rep.refund),L.rep.refunded+" 单退款"],
    ["拒单",L.rep.rejected+" 单",""],
    ["净额",money(L.rep.amt-L.rep.refund),"外卖额减退款"]]
   .map(function(x){
    return '<div class="card"><div class="l">'+x[0]+'</div><div class="v">'
     +x[1]+'</div><div class="s">'+x[2]+"</div></div>"}).join("")
  +"</div>"
  +'<table style="margin-top:14px"><tr><th>平台</th><th>接单</th><th>外卖额</th><th>退款</th><th>拒单</th></tr>'
  +L.rep.byPlatform.filter(function(p){return L._dlPlat==="all"||p.name.indexOf({meituan:"美团",eleme:"饿了么",jd:"京东"}[L._dlPlat]||"\u0000")===0}).map(function(p){
    return "<tr><td><b>"+p.name+"</b></td><td>"+p.n
     +' 单</td><td class="money">'+money(p.amt)
     +'</td><td class="money">'+money(p.refund)+"</td><td>"
     +p.rejected+" 单</td></tr>"}).join("")
  +"</table>"
  +(L.rep.top.length?'<h3 style="margin-top:20px">外卖菜品销量</h3>'
   +'<table><tr><th>菜品</th><th>销量</th><th>销售额</th></tr>'
   +L.rep.top.map(function(d,i){
     return "<tr><td><b>"+(i+1)+". "+esc(d.name)+"</b></td><td>"+d.qty
      +' 份</td><td class="money">'+money(d.amt)+"</td></tr>"}).join("")
   +"</table>":'<p class="muted">'+L.repLabel+"暂无外卖销量</p>")
  +"</div>";
return {__r:1,v:(L.h+((L._dlPlat==="all"||L._dlPlat==="self")?selfDeliveryHtml():""))}
}
function vDelivery(){var L={__this:this,__args:arguments};var __hs=[__fsc4883,__fsc4884,__fsc4885,__fsc4886];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
