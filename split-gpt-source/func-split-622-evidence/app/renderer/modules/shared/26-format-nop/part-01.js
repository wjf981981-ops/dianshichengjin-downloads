/* split-deep2: modules/shared/26-format-nop.js 第2-781行 (part 1/3), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 26-format-nop.js：业态专属/NOP整合层（原 index.html 70008-71653 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ===== 业态专属操作 r8：火锅锅底蘸料/烧烤串类/酒吧存酒开瓶/烘焙尾款/零售称重条码/自助餐计时/奶茶规格加料/快餐叫下一个 =====
   只挂在桌台订单与快餐订单的购物车下，按 S.store.mode 显示；收费行走订单行(modeFee)进结账对账，不动词典与其它模块。 */
function modeCfg(){
 if(!S.modeCfg)S.modeCfg={};
 var c=S.modeCfg,d={dipPrice:6,corkPrice:50,teaAddon:3,teaLarge:3,coffeeLarge:3,coffeeXLarge:6};
 Object.keys(d).forEach(function(k){if(c[k]==null)c[k]=d[k]});
 if(!Array.isArray(S.barStorage))S.barStorage=[];
 return c}
function moOrder(ctx){return ctx==="fast"?S.fastCart:(tableById(curTable)||{order:[]}).order}
function moUpsert(order,key,name,price,qty,note){
 var line=order.filter(function(i){return i.key===key&&i.status!=="returned"})[0];
 if(!line){line={key:key,dishId:"",name:name,price:price,qty:qty,note:note||"",status:"new",modeFee:true};order.push(line)}
 else{line.name=name;line.price=price;line.qty=qty;line.note=note||""}
 return line}
function moAddItem(order,name,price,qty,note){
 var ex=order.filter(function(i){return i.name===name&&(i.note||"")===(note||"")&&i.status==="new"&&i.price===price})[0];
 if(ex){ex.qty+=qty;return ex}
 var it={key:uid("i"),dishId:"",name:name,price:price,qty:qty,note:note||"",status:"new"};
 order.push(it);return it}
function moPanel(title,inner){
 return '<div style="margin-top:14px;padding:14px;border:2px solid var(--line);border-radius:14px">'
  +'<div class="row"><b style="font-size:17px">'+title+'</b></div>'+inner+'</div>'}
var MO_BASES=[["清汤锅",38],["麻辣锅",48],["鸳鸯锅",58],["番茄锅",42],["菌汤锅",45]];
var MO_SKEWERS=[["羊肉串",5],["牛肉串",6],["五花肉串",4],["鸡翅",8],["烤韭菜",3],["烤馒头",3]];
var milkQuickKey="";
function __fsc105995(__fsL105994){
__fsL105994.m=(S.store.mode);__fsL105994.c=(modeCfg());__fsL105994.order=(__fsL105994.ctx==="fast"?S.fastCart:(__fsL105994.t?__fsL105994.t.order:[]));
if(__fsL105994.m==="火锅"){
  __fsL105994.base=(__fsL105994.order.filter(function(i){return i.key==="hotpot-base"})[0]);
  __fsL105994.dip=(__fsL105994.order.filter(function(i){return i.key==="hotpot-dip"})[0]);
  return {__r:1,v:(moPanel("火锅 · 锅底蘸料",
   '<div class="row" style="margin-top:10px;flex-wrap:wrap">'
   +MO_BASES.map(function(b){return '<button class="btn'+(__fsL105994.base&&__fsL105994.base.name===b[0]?" pri":"")
     +'" data-mact="hotpot-base" data-ctx="'+__fsL105994.ctx+'" data-n="'+b[0]+'" data-p="'+b[1]+'">'
     +b[0]+" "+money(b[1])+"</button>"}).join("")+'</div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap"><span>蘸料</span>'
   +'<input id="mo-dip-people" type="number" min="1" style="width:80px" aria-label="蘸料人数" value="'
   +(__fsL105994.dip?__fsL105994.dip.qty:(__fsL105994.t?__fsL105994.t.people:2))+'"><span>人 ×</span>'
   +'<input id="mo-dip-price" type="number" min="0" step="0.5" style="width:80px" aria-label="蘸料单价" value="'+__fsL105994.c.dipPrice+'">'
   +'<span>元/人</span><button class="btn pri" data-mact="hotpot-dip" data-ctx="'+__fsL105994.ctx+'">蘸料入单</button>'
   +(__fsL105994.dip?'<button class="btn" data-mact="hotpot-dip-off" data-ctx="'+__fsL105994.ctx+'">不要蘸料</button>':"")
   +'</div>'+(__fsL105994.base?'<div class="muted" style="margin-top:8px">已选锅底：'+esc(__fsL105994.base.name)+" "+money(__fsL105994.base.price)+'</div>':"")))};}
if(__fsL105994.m==="烧烤"){
  return {__r:1,v:(moPanel("烧烤 · 串类",
   MO_SKEWERS.map(function(s){
    var inOrder=__fsL105994.order.filter(function(i){return i.name===s[0]&&i.status!=="returned"})
      .reduce(function(a,i){return a+i.qty},0);
    return '<div class="row" style="margin-top:8px"><span class="grow"><b>'+s[0]+'</b> '
     +money(s[1])+'/串'+(inOrder?' <span class="badge b-busy">已点 '+inOrder+' 串</span>':"")+'</span>'
     +'<button class="btn" data-mact="bbq-add" data-ctx="'+__fsL105994.ctx+'" data-n="'+s[0]+'" data-p="'+s[1]+'" data-q="1">＋1串</button>'
     +'<button class="btn" data-mact="bbq-add" data-ctx="'+__fsL105994.ctx+'" data-n="'+s[0]+'" data-p="'+s[1]+'" data-q="10">＋10串</button></div>'}).join("")
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'
   +'<input id="mo-bbq-name" class="grow" placeholder="其它串品名" aria-label="其它串品名">'
   +'<input id="mo-bbq-price" type="number" min="0" step="0.5" style="width:90px" placeholder="元/串" aria-label="串单价">'
   +'<input id="mo-bbq-qty" type="number" min="1" style="width:80px" value="5" aria-label="串数量">'
   +'<button class="btn pri" data-mact="bbq-custom" data-ctx="'+__fsL105994.ctx+'">加串</button></div>'
   +'<div class="muted" style="margin-top:8px">辣度、烤法点购物车里串品名展开选。</div>'))};}
if(__fsL105994.m==="酒吧"){
  __fsL105994.list=(S.barStorage.filter(function(r){return r.remain>0}));
  return {__r:1,v:(moPanel("酒吧 · 存酒开瓶",
   '<div class="row" style="margin-top:10px;flex-wrap:wrap"><span>自带酒开瓶费</span>'
   +'<input id="mo-cork-qty" type="number" min="1" style="width:70px" value="1" aria-label="开瓶瓶数"><span>瓶 ×</span>'
   +'<input id="mo-cork-price" type="number" min="0" step="1" style="width:80px" value="'+__fsL105994.c.corkPrice+'" aria-label="开瓶费单价">'
   +'<span>元/瓶</span><button class="btn pri" data-mact="bar-cork" data-ctx="'+__fsL105994.ctx+'">开瓶费入单</button></div>'
   +'<div class="cols" style="margin-top:12px">'
   +'<label class="f"><span>存酒客人</span><input id="mo-bar-customer" aria-label="存酒客人" placeholder="姓名"></label>'
   +'<label class="f"><span>客人电话</span><input id="mo-bar-phone" aria-label="存酒电话" placeholder="手机号"></label>'
   +'<label class="f"><span>酒名</span><input id="mo-bar-wine" aria-label="存酒酒名" placeholder="如 轩尼诗VSOP"></label>'
   +'<label class="f"><span>存酒瓶数</span><input id="mo-bar-qty" type="number" min="1" value="1" aria-label="存酒瓶数"></label>'
   +'<label class="f"><span>存酒到期</span><input id="mo-bar-expire" type="date" aria-label="存酒到期"></label></div>'
   +'<div class="row"><button class="btn pri" data-mact="bar-store" data-ctx="'+__fsL105994.ctx+'">登记存酒</button>'
   +'<span class="muted">在存 '+__fsL105994.list.length+' 笔</span></div>'
   +(__fsL105994.list.length?__fsL105994.list.map(function(r){
     return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow"><b>'+esc(r.wine)+'</b> 剩 '+r.remain+'/'+r.qty+' 瓶<br>'
      +'<span class="muted">'+esc(r.customer)+(r.phone?" "+esc(maskPhone(r.phone)):"")
      +(r.expire?" · 到期 "+esc(r.expire):"")+' · 存于 '+esc(r.at||"")+'</span></span>'
      +'<button class="btn" data-mact="bar-take" data-ctx="'+__fsL105994.ctx+'" data-id="'+r.id+'">取1瓶上桌</button></div>'}).join("")
     :'<p class="muted">暂无在存酒，客人喝不完登记在这里，下次来取。</p>')))};}
}
function __fsc105996(__fsL105994){
if(__fsL105994.m==="自助餐"){
  if(__fsL105994.ctx!=="table"||!__fsL105994.t)return {__r:1,v:(moPanel("自助餐 · 计时与服务",'<p class="muted" style="margin-top:8px">自助餐在桌台开台按人数收费计时。</p>'))};
  __fsL105994.cfg=(gapCfg());__fsL105994.mins=(+__fsL105994.cfg.buffetMinutes||120);
  __fsL105994.el=(__fsL105994.t.openedAtISO?Math.max(0,Math.floor((Date.now()-new Date(__fsL105994.t.openedAtISO).getTime())/60000)):0);
  __fsL105994.left=(__fsL105994.mins-__fsL105994.el);__fsL105994.over=(__fsL105994.left<0?Math.ceil(-__fsL105994.left/30):0);
  if(!Array.isArray(__fsL105994.t.buffetCare))__fsL105994.t.buffetCare=[];
  if(!Array.isArray(__fsL105994.t.buffetSvc))__fsL105994.t.buffetSvc=[];
  if(!Array.isArray(__fsL105994.t.buffetPatrol))__fsL105994.t.buffetPatrol=[];
  if(!Array.isArray(S.buffetWaitCare))S.buffetWaitCare=[];
  __fsL105994.careItems=(["热毛巾","围裙","发绳","眼镜布","手机袋","儿童座椅","儿童餐具","老人关怀","孕妇关怀","生日客人"]);
  __fsL105994.callItems=(["加汤加水","换骨碟","撤空盘","补餐具","补纸巾","桌面清理","打包盒","叫服务员","生日服务","帮忙拍照"]);
  __fsL105994.waitItems=(["小吃饮料","美甲","棋牌充电","儿童区","等位热毛巾"]);
  __fsL105994.pend=(__fsL105994.t.buffetSvc.filter(function(r){return !r.done}));
  __fsL105994.doneN=(__fsL105994.t.buffetSvc.length-__fsL105994.pend.length);
  __fsL105994.lastPatrol=(__fsL105994.t.buffetPatrol.length?__fsL105994.t.buffetPatrol[__fsL105994.t.buffetPatrol.length-1]:null);
  __fsL105994.nextPatrolTs=((__fsL105994.lastPatrol?__fsL105994.lastPatrol.ts:(__fsL105994.t.openedAtISO?new Date(__fsL105994.t.openedAtISO).getTime():Date.now()))+15*60000);
  __fsL105994.patrolOver=(Date.now()>__fsL105994.nextPatrolTs);
  __fsL105994.chip=(function(act,name,on){return '<button class="btn'+(on?" pri":"")+'" style="min-height:44px;padding:8px 16px;font-size:15px" data-mact="'+act+'" data-n="'+name+'" aria-pressed="'+!!on+'">'+(on?"✓ ":"")+name+'</button>'});
  __fsL105994.sec=(function(title,inner){return '<div style="margin-top:14px"><b style="font-size:16px">'+title+'</b>'
   +'<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:8px">'+inner+'</div></div>'});
  return {__r:1,v:(moPanel("自助餐 · 计时与服务",
   '<div class="row" style="margin-top:10px;flex-wrap:wrap"><span>开台 '+esc(__fsL105994.t.openedAt||"—")
   +' · 限时 '+__fsL105994.mins+' 分钟 · 已用 <b>'+__fsL105994.el+'</b> 分钟 · '
   +(__fsL105994.left>=0?'还剩 <b>'+__fsL105994.left+'</b> 分钟':'<b style="color:#c93b32">已超时 '+(-__fsL105994.left)+' 分钟（'+__fsL105994.over+' 个30分钟/人）</b>')
   +'</span></div>'
   +'<div class="row" style="margin-top:10px"><span>人数 '+money(__fsL105994.cfg.buffetPrice||98)+'/人</span>'
   +'<button class="btn" data-mact="buffet-people" data-d="-1" aria-label="减少人数">−</button>'
   +'<b style="min-width:36px;text-align:center">'+__fsL105994.t.people+' 人</b>'
   +'<button class="btn" data-mact="buffet-people" data-d="1" aria-label="增加人数">＋</button>'
   +'<button class="btn" data-mact="buffet-refresh">刷新计时</button></div>'
   +'<div class="muted" style="margin-top:8px">超时每30分钟加收 '+money(__fsL105994.cfg.buffetOverPer30||0)+'/人，结账自动入单；改人数自动同步自助餐行。</div>'
   +__fsL105994.sec("入座关怀",__fsL105994.careItems.map(function(n){return __fsL105994.chip("buffet-care",n,__fsL105994.t.buffetCare.indexOf(n)>=0)}).join(""))
   +__fsL105994.sec("服务呼叫",__fsL105994.callItems.map(function(n){return __fsL105994.chip("buffet-call",n,false)}).join(""))
   +'<div style="margin-top:12px;padding:12px 16px;border:1.5px solid #c9a86a;box-shadow:0 0 0 2px #fff,0 0 0 3px rgba(201,168,106,.45);border-radius:12px">'
   +'<div class="row"><b style="font-size:16px">服务待办 '+__fsL105994.pend.length+' 件</b><span class="grow"></span>'
   +(__fsL105994.doneN?'<span class="muted">已完成 '+__fsL105994.doneN+' 件</span><button class="btn" data-mact="buffet-clear-done">清除已完成</button>':"")
   +'</div>'
   +(__fsL105994.pend.length?__fsL105994.pend.map(function(r){
      var waitMin=Math.max(0,Math.floor((Date.now()-r.ts)/60000));
      return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
       +'<span class="grow"><b style="font-size:16px">'+esc(r.name)+'</b> '
       +'<span class="muted">'+esc(r.at)+' 呼叫 · 已等 '+waitMin+' 分钟</span></span>'
       +'<button class="btn pri" data-mact="buffet-done" data-id="'+r.id+'">完成</button></div>'}).join("")
     :'<p class="muted" style="margin:8px 0 0">暂无待办，客人有需要点上面服务呼叫。</p>')
   +'</div>'
   +__fsL105994.sec("巡台（每15分钟）",
     '<span style="font-size:15px">已巡 <b>'+__fsL105994.t.buffetPatrol.length+'</b> 次'
     +(__fsL105994.lastPatrol?' · 上次 '+esc(__fsL105994.lastPatrol.at):"")
     +' · 下次 <b'+(__fsL105994.patrolOver?' style="color:#c93b32"':"")+'>'
     +new Date(__fsL105994.nextPatrolTs).toTimeString().slice(0,5)+(__fsL105994.patrolOver?"（已到时）":"")+'</b></span>'
     +'<button class="btn pri" data-mact="buffet-patrol">巡台一次</button>')
   +__fsL105994.sec("等位区服务",__fsL105994.waitItems.map(function(n){return __fsL105994.chip("buffet-waitcare",n,S.buffetWaitCare.indexOf(n)>=0)}).join(""))
   +__fsL105994.sec("用餐满意度",["满意","一般","不满意"].map(function(n){return __fsL105994.chip("buffet-rate",n,__fsL105994.t.buffetRating===n)}).join(""))
   ))};}
}
function __fsc105997(__fsL105994){
if(__fsL105994.m==="奶茶"){
  __fsL105994.items=(__fsL105994.order.filter(function(i){return i.status!=="returned"&&!isGiftItem(i)&&!i.modeFee}));
  __fsL105994.last=(__fsL105994.items.filter(function(i){return i.key===milkQuickKey})[0]||__fsL105994.items[__fsL105994.items.length-1]);
  __fsL105994.words=(__fsL105994.last?(__fsL105994.last.note||"").split(/\s+/).filter(Boolean):[]);
  __fsL105994._ms=(S.milkSpec||{});
  __fsL105994._def=({"甜度":__fsL105994._ms.sweet||"五分糖","冰量":(__fsL105994._ms.ice==="常温"?"温热":__fsL105994._ms.ice)||"少冰","杯型":"中杯"});
  __fsL105994.groups=([["甜度",["全糖","七分糖","五分糖","三分糖","无糖"],1],
   ["冰量",["正常冰","少冰","去冰","温热","热饮"],1],
   ["加料",["加珍珠","加椰果","加布丁","加奶盖","加芋圆"],0],
   ["杯型",["中杯","大杯"],1]]);
  __fsL105994._on=(function(g,n){return __fsL105994.words.indexOf(n)>=0
   ||(!g[1].some(function(x){return __fsL105994.words.indexOf(x)>=0})&&__fsL105994._def[g[0]]===n)});
  return {__r:1,v:('<div style="margin:0 0 12px;padding:12px 14px;border:1.5px solid #c9a86a;'
   +'box-shadow:0 0 0 2px #fff,0 0 0 3px rgba(201,168,106,.45);border-radius:14px">'
   +'<div class="row"><b style="font-size:16px">甜度冰量加料杯型</b><span class="grow"></span>'
   +'<span class="muted">'+(__fsL105994.last?esc(__fsL105994.last.name)+" "+money(__fsL105994.last.price):"先点一杯饮品")+'</span></div>'
   +(__fsL105994.items.length>1?'<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'
     +__fsL105994.items.map(function(i){return '<button class="btn'+(__fsL105994.last&&i.key===__fsL105994.last.key?" pri":"")
       +'" style="padding:5px 12px;min-height:36px" data-mact="tea-item" data-k="'+esc(i.key)+'">'
       +esc(i.name)+'</button>'}).join("")+'</div>':"")
   +__fsL105994.groups.map(function(g){
     return '<div style="display:flex;align-items:flex-start;gap:8px;margin-top:9px">'
      +'<b style="flex:0 0 34px;padding-top:7px;font-size:14px">'+g[0]+'</b>'
      +'<div class="note-chips" style="gap:6px">'
      +g[1].map(function(n){return '<button class="note-chip'+(__fsL105994._on(g,n)?" on":"")
        +'" style="padding:6px 12px;font-size:14px;min-height:38px" data-mact="tea-note" data-ctx="'+__fsL105994.ctx
        +'" data-k="'+(__fsL105994.last?esc(__fsL105994.last.key):"")+'" data-g="'+g[0]+'" data-n="'+n
        +'" data-single="'+g[2]+'" aria-pressed="'+__fsL105994._on(g,n)+'">'+n
        +(g[0]==="加料"?" +"+money(__fsL105994.c.teaAddon):n==="大杯"?" +"+money(__fsL105994.c.teaLarge):"")
        +'</button>'}).join("")+'</div></div>'}).join("")+'</div>')};}
}
function __fsc105998(__fsL105994){
if(__fsL105994.m==="咖啡"){
  __fsL105994.citems=(__fsL105994.order.filter(function(i){return i.status!=="returned"&&!isGiftItem(i)&&!i.modeFee}));
  __fsL105994.clast=(__fsL105994.citems[__fsL105994.citems.length-1]);
  __fsL105994.cwords=(__fsL105994.clast?(__fsL105994.clast.note||"").split(/\s+/).filter(Boolean):[]);
  __fsL105994.cgroups=([["杯型",[["中杯",0],["大杯",3],["超大杯",6]],1],
   ["温度",[["热",0],["温热",0],["正常冰",0],["少冰",0],["去冰",0]],1],
   ["糖度",[["无糖",0],["少糖",0],["标准糖",0],["多糖",0]],1],
   ["浓度",[["标准浓度",0],["加一份浓缩",5],["低因",0]],1],
   ["奶类",[["牛奶",0],["燕麦奶",3],["豆奶",3],["去奶",0]],1],
   ["加料",[["加奶油",3],["加焦糖糖浆",2],["加香草糖浆",2],["加珍珠",3]],0]]);
  return {__r:1,v:(moPanel("咖啡 · 规格加料",
   '<div class="muted" style="margin-top:8px">'+(__fsL105994.clast?"正在调：<b>"+esc(__fsL105994.clast.name)+"</b> "+money(__fsL105994.clast.price)
     +(__fsL105994.cwords.length?" · "+esc(__fsL105994.cwords.join(" ")):""):"先点一杯，再选杯型冷热糖度浓度奶类加料")+'</div>'
   +__fsL105994.cgroups.map(function(g){
     return '<div class="note-group" style="margin-top:8px"><b>'+g[0]+'</b><div class="note-chips">'
      +g[1].map(function(n){return '<button class="note-chip'+(__fsL105994.cwords.indexOf(n[0])>=0?" on":"")
        +'" data-mact="tea-note" data-ctx="'+__fsL105994.ctx+'" data-g="'+g[0]+'" data-n="'+n[0]
        +'" data-single="'+g[2]+'" aria-pressed="'+(__fsL105994.cwords.indexOf(n[0])>=0)+'">'+n[0]
        +(n[1]?" +"+money(n[1]):"")+'</button>'}).join("")+'</div></div>'}).join("")))};}
if(__fsL105994.m==="零售"){
  if(__fsL105994.ctx!=="fast")return {__r:1,v:("")};
  __fsL105994.weighed=(S.dishes.filter(function(d){return d.weighed||d.barcode}));
  __fsL105994.opts=((__fsL105994.weighed.length?__fsL105994.weighed:S.dishes).map(function(d){
   return '<option value="'+d.id+'">'+esc(d.name)+" "+money(d.price)+"/"+esc(d.unit||"斤")
    +(d.barcode?" · PLU "+esc(d.barcode):" · 未绑PLU")+'</option>'}).join(""));
  return {__r:1,v:(moPanel("零售 · 称重条码",
   '<div class="cols" style="margin-top:10px">'
   +'<label class="f"><span>称重商品</span><select id="mo-ret-dish" aria-label="称重商品">'+__fsL105994.opts+'</select></label>'
   +'<label class="f"><span>PLU（5位）</span><input id="mo-ret-plu" maxlength="5" inputmode="numeric" aria-label="PLU" placeholder="如 10001"></label>'
   +'<label class="f"><span>重量（克）</span><input id="mo-ret-grams" type="number" min="1" value="500" aria-label="称重克数"></label></div>'
   +'<div class="row" style="flex-wrap:wrap"><button class="btn pri" data-mact="ret-gen">绑定PLU并生成称重条码</button>'
   +'<b id="mo-ret-code" style="font-size:18px"></b></div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'
   +'<input id="mo-ret-scan" class="grow" placeholder="扫称重条码 / 输条码" aria-label="称重条码输入">'
   +'<button class="btn pri" data-mact="ret-scan">扫码入单</button></div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap"><span>手动称重</span>'
   +'<input id="mo-ret-jin" type="number" min="0" step="0.05" style="width:100px" value="1" aria-label="手动称重斤数"><span>斤</span>'
   +'<button class="btn" data-mact="ret-weigh">称重入单</button></div>'))};}
}
function __fsc105999(__fsL105994){
if(__fsL105994.m==="烘焙"){
  __fsL105994.bb=(ensureBakery());
  __fsL105994.pend=(__fsL105994.bb.reservations.filter(function(r){return r.status==="待制作"||r.status==="制作中"||r.status==="待取货"}));
  return {__r:1,v:(moPanel("烘焙 · 预订取货",
   '<div class="row" style="margin-top:10px"><span class="muted">待制作/待取货 '+__fsL105994.pend.length+' 单</span>'
   +'<span class="grow"></span><button class="btn pri" data-act="go" data-v="bakery">去烘焙中心预订</button></div>'
   +__fsL105994.pend.slice(0,5).map(function(r){
     var tail=Math.max(0,(r.amount||0)-(r.deposit||0));
     return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow"><b>'+esc(r.cake)+" "+esc(r.size)+'</b> '+esc(r.status)
      +'<br><span class="muted">'+esc(r.customer)+" · 取货 "+esc(r.pickupDate)+" "+esc(r.pickupTime)
      +" · 尾款 "+money(tail)+(r.tailInCart?"（已入收银）":"")+'</span></span>'
      +(tail>0&&!r.tailInCart?'<button class="btn" data-mact="bakery-tail" data-id="'+r.id+'">尾款入收银</button>':"")
      +'</div>'}).join("")))};}
return {__r:1,v:("")};
}
function modeOpsHtml(ctx,t){var __fsL105994={__this:this,__args:arguments};__fsL105994.ctx=ctx;__fsL105994.t=t;var __hs=[__fsc105995,__fsc105996,__fsc105997,__fsc105998,__fsc105999];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105994);if(__o&&__o.__r)return __o.v}}
function moTeaRecalc(it){
 var dish=dishById(it.dishId);
 var fee=dish&&dish.addonFee>0?dish.addonFee:modeCfg().teaAddon;
 var ws=(it.note||"").split(/\s+/).filter(Boolean);
 var paid={"加一份浓缩":5,"燕麦奶":3,"豆奶":3,"加奶油":3,"加焦糖糖浆":2,"加香草糖浆":2,"加珍珠":3};
 var n=ws.filter(function(w){
  return w.indexOf("加")===0&&w!=="加急"&&w!=="加辣"&&w!=="加一份浓缩"}).length;
 var newAddon=S.store.mode==="咖啡"
  ?ws.reduce(function(a,w){return a+(paid[w]||0)},0)
  :Math.round(n*fee*100)/100,oldAddon=it._addonInPrice||0;
 var newCup=/超大杯/.test(it.note||"")?6:/(^|\s)大杯(\s|$)/.test(it.note||"")
  ?(S.store.mode==="咖啡"?3:modeCfg().teaLarge):0,oldCup=it._cupInPrice||0;
 it.price=Math.round((it.price+newAddon-oldAddon+newCup-oldCup)*100)/100;
 it._addonInPrice=newAddon;it._cupInPrice=newCup}
function moEan13(body12){
 var sum=0;for(var i=0;i<12;i++)sum+=parseInt(body12[i],10)*(i%2?3:1);
 return body12+String((10-sum%10)%10)}
function __fsc106001(__fsL106000){
__fsL106000.cust=((($("#mo-bar-customer")||{}).value||"").trim());
__fsL106000.wine=((($("#mo-bar-wine")||{}).value||"").trim());
__fsL106000.qty=(Math.max(1,parseInt(($("#mo-bar-qty")||{}).value,10)||1));
if(!__fsL106000.cust||!__fsL106000.wine){toast("填存酒客人和酒名");return {__r:1,v:undefined};}
S.barStorage.unshift({id:uid("bar"),customer:__fsL106000.cust,
   phone:(($("#mo-bar-phone")||{}).value||"").trim(),wine:__fsL106000.wine,qty:__fsL106000.qty,remain:__fsL106000.qty,
   expire:(($("#mo-bar-expire")||{}).value||""),at:localToday()});
log("存酒",__fsL106000.cust+" "+__fsL106000.wine+" "+__fsL106000.qty+"瓶");
save();
render();
toast(__fsL106000.cust+" 存酒 "+__fsL106000.wine+" "+__fsL106000.qty+"瓶已登记");
return {__r:1,v:undefined};
}
function __fsc106003(__fsL106000){
__fsL106000.bt=(tableById(curTable));
if(!__fsL106000.bt)return {__r:1,v:undefined};
if(!Array.isArray(__fsL106000.bt.buffetCare))__fsL106000.bt.buffetCare=[];
if(!Array.isArray(__fsL106000.bt.buffetSvc))__fsL106000.bt.buffetSvc=[];
if(!Array.isArray(__fsL106000.bt.buffetPatrol))__fsL106000.bt.buffetPatrol=[];
if(!Array.isArray(S.buffetWaitCare))S.buffetWaitCare=[];
__fsL106000.bn=(__fsL106000.el.getAttribute("data-n")||"");
if(__fsL106000.act==="buffet-care"){
   __fsL106000.ci=(__fsL106000.bt.buffetCare.indexOf(__fsL106000.bn));
   if(__fsL106000.ci>=0)__fsL106000.bt.buffetCare.splice(__fsL106000.ci,1);else __fsL106000.bt.buffetCare.push(__fsL106000.bn);
   log("自助餐入座关怀",__fsL106000.bt.name+" "+__fsL106000.bn+(__fsL106000.ci>=0?" 取消":" 已备"));
   save();render();toast(__fsL106000.bt.name+" "+__fsL106000.bn+(__fsL106000.ci>=0?" 已取消":" 已备好"));return {__r:1,v:undefined};}
if(__fsL106000.act==="buffet-call"){
   if(__fsL106000.bt.buffetSvc.some(function(r){return !r.done&&r.name===__fsL106000.bn})){
    toast(__fsL106000.bt.name+"「"+__fsL106000.bn+"」已在待办里");return {__r:1,v:undefined};}
   __fsL106000.bt.buffetSvc.push({id:uid("bsvc"),name:__fsL106000.bn,at:nowT(),ts:Date.now(),done:false,doneAt:""});
   log("自助餐服务呼叫",__fsL106000.bt.name+" "+__fsL106000.bn);
   if(typeof announce==="function")announce("waiter",__fsL106000.bt.name+" "+__fsL106000.bn);
   save();render();toast(__fsL106000.bt.name+" 已呼叫："+__fsL106000.bn);return {__r:1,v:undefined};}
}
function __fsc106004(__fsL106000){
if(__fsL106000.act==="buffet-done"){
   __fsL106000.rec=(__fsL106000.bt.buffetSvc.filter(function(r){return r.id===__fsL106000.el.getAttribute("data-id")})[0]);
   if(__fsL106000.rec&&!__fsL106000.rec.done){__fsL106000.rec.done=true;__fsL106000.rec.doneAt=nowT();
    log("自助餐服务完成",__fsL106000.bt.name+" "+__fsL106000.rec.name+" "+__fsL106000.rec.at+"→"+__fsL106000.rec.doneAt)}
   save();render();toast(__fsL106000.rec?__fsL106000.rec.name+" 已完成":"已完成");return {__r:1,v:undefined};}
if(__fsL106000.act==="buffet-clear-done"){
   __fsL106000.bt.buffetSvc=__fsL106000.bt.buffetSvc.filter(function(r){return !r.done});
   save();render();toast("已清除已完成服务");return {__r:1,v:undefined};}
if(__fsL106000.act==="buffet-patrol"){
   __fsL106000.bt.buffetPatrol.push({at:nowT(),ts:Date.now()});
   log("自助餐巡台",__fsL106000.bt.name+" 第"+__fsL106000.bt.buffetPatrol.length+"次");
   save();render();toast(__fsL106000.bt.name+" 已巡台 "+__fsL106000.bt.buffetPatrol.length+" 次");return {__r:1,v:undefined};}
if(__fsL106000.act==="buffet-waitcare"){
   __fsL106000.wi=(S.buffetWaitCare.indexOf(__fsL106000.bn));
   if(__fsL106000.wi>=0)S.buffetWaitCare.splice(__fsL106000.wi,1);else S.buffetWaitCare.push(__fsL106000.bn);
   log("等位区服务",__fsL106000.bn+(__fsL106000.wi>=0?" 关闭":" 开启"));
   save();render();toast("等位区"+__fsL106000.bn+(__fsL106000.wi>=0?" 已关闭":" 已开启"));return {__r:1,v:undefined};}
if(__fsL106000.act==="buffet-rate"){
   __fsL106000.bt.buffetRating=__fsL106000.bn;
   log("自助餐满意度",__fsL106000.bt.name+" "+__fsL106000.bn);
   if(__fsL106000.bn==="不满意"&&!__fsL106000.bt.buffetSvc.some(function(r){return !r.done&&r.name==="店长回访"})){
    __fsL106000.bt.buffetSvc.push({id:uid("bsvc"),name:"店长回访",at:nowT(),ts:Date.now(),done:false,doneAt:""})}
   save();render();toast(__fsL106000.bt.name+" 满意度："+__fsL106000.bn+(__fsL106000.bn==="不满意"?"，已生成店长回访待办":""));return {__r:1,v:undefined};}
return {__r:1,v:undefined};
}
function __fsc106006(__fsL106000){
__fsL106000.items=(__fsL106000.order.filter(function(i){return i.status!=="returned"&&!isGiftItem(i)&&!i.modeFee}));
__fsL106000.last=(__fsL106000.items.filter(function(i){return i.key===__fsL106000.el.getAttribute("data-k")})[0]
   ||__fsL106000.items.filter(function(i){return i.key===milkQuickKey})[0]||__fsL106000.items[__fsL106000.items.length-1]);
if(!__fsL106000.last){toast("先点一杯");return {__r:1,v:undefined};}
__fsL106000.g=(__fsL106000.el.getAttribute("data-g"));__fsL106000.n=(__fsL106000.el.getAttribute("data-n"));
__fsL106000.single=(__fsL106000.el.getAttribute("data-single")==="1");
__fsL106000.groupWords=({"甜度":["全糖","七分糖","五分糖","三分糖","无糖"],
   "冰量":["正常冰","少冰","去冰","温热","热饮"],"杯型":["中杯","大杯","超大杯"],
   "温度":["热","温热","正常冰","少冰","去冰"],"糖度":["无糖","少糖","标准糖","多糖"],
   "浓度":["标准浓度","加一份浓缩","低因"],"奶类":["牛奶","燕麦奶","豆奶","去奶"]}[__fsL106000.g]||[]);
__fsL106000.words=((__fsL106000.last.note||"").split(/\s+/).filter(Boolean));
if(__fsL106000.single)__fsL106000.words=__fsL106000.words.filter(function(w){return __fsL106000.groupWords.indexOf(w)<0});
if(__fsL106000.words.indexOf(__fsL106000.n)>=0&&!__fsL106000.single)__fsL106000.words=__fsL106000.words.filter(function(w){return w!==__fsL106000.n});
  else if(__fsL106000.words.indexOf(__fsL106000.n)<0)__fsL106000.words.push(__fsL106000.n);
__fsL106000.last.note=__fsL106000.words.join(" ");
moTeaRecalc(__fsL106000.last);
}
function __fsc106007(__fsL106000){
if(S.store.mode==="奶茶"){S.milkSpec=S.milkSpec||{};
   if(__fsL106000.g==="甜度")S.milkSpec.sweet=__fsL106000.n;if(__fsL106000.g==="冰量")S.milkSpec.ice=__fsL106000.n}
save();
render();
toast(__fsL106000.last.name+" "+money(__fsL106000.last.price)+(__fsL106000.last.note?" · "+__fsL106000.last.note:""));
return {__r:1,v:undefined};
}
function __fsc106009(__fsL106000){
__fsL106000.el=(__fsL106000.e.target.closest&&__fsL106000.e.target.closest("[data-mact]"));
if(!__fsL106000.el)return {__r:1,v:undefined};
__fsL106000.act=(__fsL106000.el.getAttribute("data-mact"));__fsL106000.ctx=(__fsL106000.el.getAttribute("data-ctx")||"table");
__fsL106000.order=(moOrder(__fsL106000.ctx));__fsL106000.c=(modeCfg());
if(__fsL106000.act==="call-next"){
  __fsL106000.w=(S.queue.filter(function(q){return q.status==="waiting"})[0]);
  if(!__fsL106000.w){toast("暂无待叫号码");return {__r:1,v:undefined};}
  __fsL106000.w.status="called";__fsL106000.w.calledAt=nowT();__fsL106000.w.calledSeq=Date.now();
  __fsL106000.linked=(callPickup(__fsL106000.w.num,queueInfoOf(__fsL106000.w)));save();render();
  toast(__fsL106000.linked?"叫号器已叫 "+__fsL106000.w.num+" 号":"已语音叫 "+__fsL106000.w.num+" 号");return {__r:1,v:undefined};}
if(__fsL106000.act==="hotpot-base"){
  moUpsert(__fsL106000.order,"hotpot-base",__fsL106000.el.getAttribute("data-n"),
   parseFloat(__fsL106000.el.getAttribute("data-p"))||0,1,"锅底");
  log("火锅锅底",__fsL106000.el.getAttribute("data-n"));save();render();
  toast(__fsL106000.el.getAttribute("data-n")+" 已入单");return {__r:1,v:undefined};}
if(__fsL106000.act==="hotpot-dip"){
  __fsL106000.people=(Math.max(1,parseInt(($("#mo-dip-people")||{}).value,10)||1));
  __fsL106000.price=(Math.max(0,parseFloat(($("#mo-dip-price")||{}).value)||0));
  __fsL106000.c.dipPrice=__fsL106000.price;
  moUpsert(__fsL106000.order,"hotpot-dip","蘸料",__fsL106000.price,__fsL106000.people,"蘸料自助 · "+__fsL106000.people+"人");
  save();render();toast("蘸料 "+__fsL106000.people+"人 "+money(__fsL106000.price*__fsL106000.people)+" 已入单");return {__r:1,v:undefined};}
}
function __fsc106010(__fsL106000){
if(__fsL106000.act==="hotpot-dip-off"){
  __fsL106000.o2=(moOrder(__fsL106000.ctx));__fsL106000.idx=(__fsL106000.o2.findIndex(function(i){return i.key==="hotpot-dip"}));
  if(__fsL106000.idx>=0)__fsL106000.o2.splice(__fsL106000.idx,1);save();render();toast("已去掉蘸料");return {__r:1,v:undefined};}
if(__fsL106000.act==="bbq-add"){
  moAddItem(__fsL106000.order,__fsL106000.el.getAttribute("data-n"),parseFloat(__fsL106000.el.getAttribute("data-p"))||0,
   parseInt(__fsL106000.el.getAttribute("data-q"),10)||1,"串类");
  save();render();toast(__fsL106000.el.getAttribute("data-n")+" ＋"+__fsL106000.el.getAttribute("data-q")+"串");return {__r:1,v:undefined};}
}
function __fsc106011(__fsL106000){
if(__fsL106000.act==="bbq-custom"){
  __fsL106000.bn=((($("#mo-bbq-name")||{}).value||"").trim());
  __fsL106000.bp=(Math.max(0,parseFloat(($("#mo-bbq-price")||{}).value)||0));
  __fsL106000.bq=(Math.max(1,parseInt(($("#mo-bbq-qty")||{}).value,10)||1));
  if(!__fsL106000.bn){toast("填串品名");return {__r:1,v:undefined};}
  moAddItem(__fsL106000.order,__fsL106000.bn,__fsL106000.bp,__fsL106000.bq,"串类");save();render();toast(__fsL106000.bn+" ＋"+__fsL106000.bq+"串");return {__r:1,v:undefined};}
}
function __fsc106012(__fsL106000){
if(__fsL106000.act==="bar-cork"){
  __fsL106000.cq=(Math.max(1,parseInt(($("#mo-cork-qty")||{}).value,10)||1));
  __fsL106000.cp=(Math.max(0,parseFloat(($("#mo-cork-price")||{}).value)||0));
  __fsL106000.c.corkPrice=__fsL106000.cp;moAddItem(__fsL106000.order,"开瓶费",__fsL106000.cp,__fsL106000.cq,"自带酒开瓶");
  save();render();toast("开瓶费 "+__fsL106000.cq+"瓶 "+money(__fsL106000.cp*__fsL106000.cq)+" 已入单");return {__r:1,v:undefined};}
if(__fsL106000.act==="bar-store"){var __fso106002=__fsc106001(__fsL106000);if(__fso106002&&(__fso106002.__r||__fso106002.__b||__fso106002.__c))return __fso106002;}
}
function __fsc106013(__fsL106000){
if(__fsL106000.act==="bar-take"){
  __fsL106000.rec=(S.barStorage.filter(function(r){return r.id===__fsL106000.el.getAttribute("data-id")})[0]);
  if(!__fsL106000.rec||__fsL106000.rec.remain<=0){toast("这笔存酒已取完");return {__r:1,v:undefined};}
  __fsL106000.rec.remain--;
  moUpsert(__fsL106000.order,"bar-take-"+__fsL106000.rec.id,"取存酒·"+__fsL106000.rec.wine,0,1,
   __fsL106000.rec.customer+" 存酒取1瓶 · 还剩"+__fsL106000.rec.remain+"瓶");
  log("取存酒",__fsL106000.rec.customer+" "+__fsL106000.rec.wine+" 剩"+__fsL106000.rec.remain);save();render();
  toast(__fsL106000.rec.wine+" 已取1瓶上桌，还剩 "+__fsL106000.rec.remain+" 瓶");return {__r:1,v:undefined};}
if(__fsL106000.act==="buffet-people"){
  __fsL106000.t=(tableById(curTable));if(!__fsL106000.t)return {__r:1,v:undefined};
  __fsL106000.t.people=Math.max(1,(__fsL106000.t.people||1)+(parseInt(__fsL106000.el.getAttribute("data-d"),10)||0));
  syncPerPersonFees(__fsL106000.t);save();render();toast("自助餐 "+__fsL106000.t.people+" 人，已同步入单");return {__r:1,v:undefined};}
if(__fsL106000.act==="buffet-refresh"){render();return {__r:1,v:undefined};}
}
function __fsc106014(__fsL106000){
if(__fsL106000.act==="buffet-care"||__fsL106000.act==="buffet-call"||__fsL106000.act==="buffet-done"||__fsL106000.act==="buffet-clear-done"
  ||__fsL106000.act==="buffet-patrol"||__fsL106000.act==="buffet-waitcare"||__fsL106000.act==="buffet-rate"){var __fso106005=__fsc106003(__fsL106000);if(!__fso106005)__fso106005=__fsc106004(__fsL106000);if(__fso106005&&(__fso106005.__r||__fso106005.__b||__fso106005.__c))return __fso106005;}
}
function __fsc106015(__fsL106000){
if(__fsL106000.act==="tea-item"){milkQuickKey=__fsL106000.el.getAttribute("data-k")||"";render();return {__r:1,v:undefined};}
if(__fsL106000.act==="tea-note"){var __fso106008=__fsc106006(__fsL106000);if(!__fso106008)__fso106008=__fsc106007(__fsL106000);if(__fso106008&&(__fso106008.__r||__fso106008.__b||__fso106008.__c))return __fso106008;}
}
function __fsc106016(__fsL106000){
if(__fsL106000.act==="ret-gen"){
  __fsL106000.d=(dishById(($("#mo-ret-dish")||{}).value));
  __fsL106000.plu=((($("#mo-ret-plu")||{}).value||"").trim());
  __fsL106000.grams=(parseInt(($("#mo-ret-grams")||{}).value,10)||0);
  if(!__fsL106000.d){toast("先选称重商品");return {__r:1,v:undefined};}
  if(!/^\d{5}$/.test(__fsL106000.plu)){toast("PLU 要填5位数字");return {__r:1,v:undefined};}
  if(__fsL106000.grams<1||__fsL106000.grams>99999){toast("重量克数填 1-99999");return {__r:1,v:undefined};}
  __fsL106000.d.barcode=__fsL106000.plu;__fsL106000.d.weighed=true;__fsL106000.d.weighCodeMode="weight";
  __fsL106000.code=(moEan13("20"+__fsL106000.plu+String(__fsL106000.grams).padStart(5,"0")));
  save();
  __fsL106000.out=($("#mo-ret-code"));if(__fsL106000.out)__fsL106000.out.textContent=__fsL106000.code;
  __fsL106000.scan=($("#mo-ret-scan"));if(__fsL106000.scan)__fsL106000.scan.value=__fsL106000.code;
  log("称重条码",__fsL106000.d.name+" PLU "+__fsL106000.plu+" "+__fsL106000.grams+"克 "+__fsL106000.code);
  toast(__fsL106000.d.name+" 称重条码 "+__fsL106000.code+"，已填到扫码框");return {__r:1,v:undefined};}
}
function __fsc106017(__fsL106000){
if(__fsL106000.act==="ret-scan"){
  __fsL106000.code2=((($("#mo-ret-scan")||{}).value||"").trim());
  if(!__fsL106000.code2){toast("扫或输称重条码");return {__r:1,v:undefined};}
  fastScanAdd(__fsL106000.code2);return {__r:1,v:undefined};}
if(__fsL106000.act==="ret-weigh"){
  __fsL106000.d2=(dishById(($("#mo-ret-dish")||{}).value));
  __fsL106000.jin=(Math.round((parseFloat(($("#mo-ret-jin")||{}).value)||0)*100)/100);
  if(!__fsL106000.d2){toast("先选称重商品");return {__r:1,v:undefined};}
  if(__fsL106000.jin<=0){toast("填称重斤数");return {__r:1,v:undefined};}
  if(!retailGuard(__fsL106000.d2))return {__r:1,v:undefined};
  addToOrder(S.fastCart,__fsL106000.d2,1,"手动称重 "+__fsL106000.jin+"斤",__fsL106000.jin,null,null);
  save();render();toast(__fsL106000.d2.name+" "+__fsL106000.jin+"斤 "+money(__fsL106000.d2.price*__fsL106000.jin)+" 已入单");return {__r:1,v:undefined};}
}
function __fsc106018(__fsL106000){
if(__fsL106000.act==="bakery-tail"){
  __fsL106000.bb=(ensureBakery());
  __fsL106000.r=(__fsL106000.bb.reservations.filter(function(x){return x.id===__fsL106000.el.getAttribute("data-id")})[0]);
  if(!__fsL106000.r)return {__r:1,v:undefined};
  __fsL106000.tail=(Math.round(Math.max(0,(__fsL106000.r.amount||0)-(__fsL106000.r.deposit||0))*100)/100);
  if(__fsL106000.tail<=0){toast("这单已付清");return {__r:1,v:undefined};}
  if(__fsL106000.r.tailInCart){toast("尾款已在收银里");return {__r:1,v:undefined};}
  S.fastCart.push({key:uid("i"),dishId:"",name:__fsL106000.r.cake+" "+__fsL106000.r.size+"尾款",price:__fsL106000.tail,qty:1,
   note:"烘焙预订 "+__fsL106000.r.customer+" 取货 "+__fsL106000.r.pickupDate+" "+__fsL106000.r.pickupTime+" · 订金已收 "+money(__fsL106000.r.deposit||0),
   status:"new"});
  __fsL106000.r.tailInCart=true;
  log("烘焙尾款入收银",__fsL106000.r.customer+" "+__fsL106000.r.cake+" "+money(__fsL106000.tail));
  save();view="fast";curTable=null;render();
  toast(__fsL106000.r.cake+"尾款 "+money(__fsL106000.tail)+" 已入收银，结账收款");return {__r:1,v:undefined};}
}
document.addEventListener("click",function (e){var __fsL106000={__this:this,__args:arguments};__fsL106000.e=e;var __hs=[__fsc106009,__fsc106010,__fsc106011,__fsc106012,__fsc106013,__fsc106014,__fsc106015,__fsc106016,__fsc106017,__fsc106018];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106000);if(__o&&__o.__r)return __o.v}});
/* ===== NOP整合层（2026-12-19）：N单独页 + O左栏短名 + P简易库存酒水绑定 =====
   原则：不回退前面；所有页面级块登记左栏子项，一次只显一页（单页内长滚合规）；
   左栏只留短名，全名/说明进 data-tip（悬停/长按由既有 tooltip 显示）+ title 兜底。 */
function stockMode(){try{return (S.gap&&S.gap.stockMode)==="简易库存"?"简易库存":"标准库存"}catch(e){return "标准库存"}}
function isSimpleStock(){return stockMode()==="简易库存"}
var STOCK_CATS_SIMPLE=[["入库",[["buy","入库"]]],["出库",[["transfer","出库"]]],
 ["盘点",[["count","盘点"]]],["库存查询",[["list","库存查询"]]],
 ["报表",[["rep:库存总览","报表"]]]];
var STK_REP_SIMPLE=["库存总览","进销存汇总","入库明细","出库明细","盘点盈亏","损耗报废",
 "低库存预警","临期批次","库存盘点表","商品进销存汇总表","操作记录"];
function drinkCat(d){return /酒水|饮料|饮品|甜品饮品/.test(String((d&&d.cat)||""))}
/* split-gpt: dishSimpleDeductOn 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: drinkBindDishes 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function drinkUnboundCount(){
 return drinkBindDishes(false).filter(function(d){
  return dishSimpleDeductOn(d)&&!(d.simpleInvId&&invById(d.simpleInvId))}).length}
function __fsp106020(__fsL106019){return (__fsL106019.items||[])}
function __fsc106023(__fsL106019){
if(!dishSimpleDeductOn(__fsL106019.dish))return {__r:1,v:undefined};
__fsL106019.inv=(__fsL106019.dish.simpleInvId?invById(__fsL106019.dish.simpleInvId):null);
if(!__fsL106019.inv)return {__r:1,v:undefined};
__fsL106019.__up.moves.push({dishId:__fsL106019.dish.id,dishName:__fsL106019.it.name,invId:__fsL106019.inv.id,invName:__fsL106019.inv.name,
    qty:r3((__fsL106019.dish.simpleQty||1)*(__fsL106019.it.qty||1)),gift:isGiftItem(__fsL106019.it),
    mode:"simple",itemIdx:__fsL106019.idx,restored:0});
}
function __fsc106025(__fsL106019){
__fsL106019.card=(costCardOf(__fsL106019.dish));
if(!__fsL106019.card.has){
    if(isRetailMode()&&!isGiftItem(__fsL106019.it)){__fsL106019.rinv=(retailInvOf(__fsL106019.dish));
     if(__fsL106019.rinv){__fsL106019.rq=(__fsL106019.it.weight?__fsL106019.it.weight*__fsL106019.it.qty:__fsL106019.it.qty);
      __fsL106019.rate=(unitRate(__fsL106019.it.weight?"斤":(__fsL106019.dish.unit||__fsL106019.rinv.unit),__fsL106019.rinv.unit,__fsL106019.rinv));
      if(__fsL106019.rate==null)__fsL106019.rate=1;
      __fsL106019.rdq=(r3(__fsL106019.rq*__fsL106019.rate));
      if(__fsL106019.rdq>0)__fsL106019.__up.moves.push({dishId:__fsL106019.dish.id,dishName:__fsL106019.it.name,invId:__fsL106019.rinv.id,
       invName:__fsL106019.rinv.name,qty:__fsL106019.rdq,gift:false,mode:"standard",itemIdx:__fsL106019.idx,restored:0})}}
    return {__r:1,v:undefined};}
__fsL106019.servings=((__fsL106019.it.qty||1)*(__fsL106019.it.weight?__fsL106019.it.weight:1));
__fsL106019.card.items.forEach(function(x){
    if(!x.bound||!x.inv)return;
    var dq=r3(ccEffQty(x)*__fsL106019.servings);
    if(dq<=0)return;
    __fsL106019.__up.moves.push({dishId:__fsL106019.dish.id,dishName:__fsL106019.it.name,invId:x.inv.id,
     invName:x.inv.name,qty:dq,gift:isGiftItem(__fsL106019.it),mode:"standard",
     itemIdx:__fsL106019.idx,restored:0})})
}
function __fsc106027(__fsL106019){
if(!__fsL106019.it||__fsL106019.it.status==="returned")return {__r:1,v:undefined};
if(__fsL106019.it._stkMoves)return {__r:1,v:undefined};
__fsL106019.dish=(dishById(__fsL106019.it.dishId)
   ||S.dishes.filter(function(d){return d.name===__fsL106019.it.name})[0]);
if(!__fsL106019.dish)return {__r:1,v:undefined};
}
function __fsc106028(__fsL106019){
if(isSimpleStock()){var __fso106024=__fsc106023(__fsL106019);if(__fso106024&&(__fso106024.__r||__fso106024.__b||__fso106024.__c))return __fso106024;}else{var __fso106026=__fsc106025(__fsL106019);if(__fso106026&&(__fso106026.__r||__fso106026.__b||__fso106026.__c))return __fso106026;}
}
function __fsd106022(Lup,__this,__args,it,idx){var __fsL106019={__up:Lup,__this:__this,__args:__args};__fsL106019.it=it;__fsL106019.idx=idx;var __hs=[__fsc106027,__fsc106028];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106019);if(__o&&__o.__r)return __o.v}}
function __fsp106021(__fsL106019){return (function (it,idx){return __fsd106022(__fsL106019,this,arguments,it,idx)})}
function __fsc106029(__fsL106019){
ensureStockCfg();
if(!S.stockRules.autoDeduct)return {__r:1,v:([])};
__fsL106019.moves=([]);
void(__fsp106020(__fsL106019).forEach(__fsp106021(__fsL106019)));
return {__r:1,v:(__fsL106019.moves)};
}
function planStockMoves(items){var __fsL106019={__this:this,__args:arguments};__fsL106019.items=items;var __hs=[__fsc106029];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106019);if(__o&&__o.__r)return __o.v}}
function __fsc106031(__fsL106030){
__fsL106030.low=([]);
(__fsL106030.moves||[]).forEach(function(m){
  var inv=invById(m.invId);if(!inv||!(m.qty>0))return;
  var _alloc=[];
  var amt=invConsume(inv,m.qty,false,
   {excludeExpired:true,alloc:_alloc});
  m.batchAlloc=_alloc;
  m.amt=r2(amt);
  stockLedgerAdd("售出扣减",inv,-m.qty,
   (m.mode==="simple"?"简易出库 ":"")+m.dishName+" · "+__fsL106030.ctx
   +(m.gift?" · 赠送":""),-amt);
  if(__fsL106030.items&&__fsL106030.items[m.itemIdx]){
   var it=__fsL106030.items[m.itemIdx];
   if(!Array.isArray(it._stkMoves))it._stkMoves=[];
   it._stkMoves.push({dishId:m.dishId,dishName:m.dishName,invId:m.invId,
    invName:m.invName,qty:m.qty,amt:m.amt,gift:!!m.gift,mode:m.mode,
    itemIdx:m.itemIdx,restored:0,
    batchAlloc:JSON.parse(JSON.stringify(m.batchAlloc||[]))})}
  if(inv.qty<=inv.warn)__fsL106030.low.push(inv.name+"剩"+inv.qty+inv.unit);
  if(S.stockRules.autoSoldout&&inv.qty<=0){
   var d=dishById(m.dishId);
   if(d&&!d.soldout){d.soldout=true;d._autoSoldout=true}}});
}
function __fsc106032(__fsL106030){
if(__fsL106030.low.length&&S.stockRules.warnVoice&&bizSettings().stockWarn)
  try{announce("stock","库存预警，"+__fsL106030.low.join("、")+"，请及时补货")}catch(e){}
return {__r:1,v:(__fsL106030.moves)};
}
function execStockMoves(moves,items,ctx){var __fsL106030={__this:this,__args:arguments};__fsL106030.moves=moves;__fsL106030.items=items;__fsL106030.ctx=ctx;var __hs=[__fsc106031,__fsc106032];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106030);if(__o&&__o.__r)return __o.v}}
function stockShortagesPlan(items){
 var need={};
 planStockMoves(items).forEach(function(m){
  var inv=invById(m.invId);if(!inv)return;
  if(!need[m.invId])need[m.invId]={inv:inv,qty:0};
  need[m.invId].qty=r3(need[m.invId].qty+m.qty)});
 return Object.keys(need).map(function(k){return need[k]})
  .filter(function(n){return n.qty>invAvailQty(n.inv)+0.0001})}
/* 入库后自动沽清恢复：包装 invAdd */
var _invAdd0=invAdd;
invAdd=function(i,qty,price,expire,wh){
 var r=_invAdd0(i,qty,price,expire,wh);
 try{if(i.qty>0)(S.dishes||[]).forEach(function(d){
  if(d._autoSoldout&&d.simpleInvId===i.id){d.soldout=false;d._autoSoldout=false}})}catch(e){}
 return r};
/* 送单扣扫描：已送单未扣行补扣（扫码同步进来也补）；结账扣模式不扫 */
function __fsc106034(__fsL106033){
ensureStockCfg();
if(!S.stockRules.autoDeduct||S.stockRules.deductAt!=="send")return {__r:1,v:undefined};
__fsL106033.pools=([]);
(S.tables||[]).forEach(function(t){if(t.order&&t.order.length)
   __fsL106033.pools.push({items:t.order,label:(t.name||t.id||"桌台")+"桌"})});
(S.holds||[]).forEach(function(h){if(h.items&&h.items.length)
   __fsL106033.pools.push({items:h.items,label:"挂单"})});
__fsL106033.did=(false);
}
function __fsc106035(__fsL106033){
__fsL106033.pools.forEach(function(p){
   var sent=p.items.filter(function(it){
    return it.status==="sent"&&!it._stkMoves});
   if(!sent.length)return;
   if(!S.stockRules.allowNegative){
    var short=stockShortagesPlan(sent);
    if(short.length){
     var nowMs=Date.now();
     if(!window._stkShortToastAt||nowMs-window._stkShortToastAt>60000){
      window._stkShortToastAt=nowMs;
      toast("库存不够，送单先不扣料："+short.map(function(n){
       return n.inv.name+" 剩 "+n.inv.qty+n.inv.unit+"、这单要 "+n.qty+n.inv.unit
      }).join("；")+"。补入库后自动扣，或开「允许负库存」")}
     return}}
   var moves=planStockMoves(sent);
   /* plan 的 itemIdx 相对 sent；exec 挂回 sent 行即可（同一对象引用） */
   execStockMoves(moves,sent,"送单扣 "+p.label);
   sent.forEach(function(it){if(!it._stkMoves)it._stkMoves=[]});
   __fsL106033.did=true});
if(__fsL106033.did)save();
}
function __fsc106039(__fsL106033){
try{var __fso106036=__fsc106034(__fsL106033);if(!__fso106036)__fso106036=__fsc106035(__fsL106033);if(__fso106036&&(__fso106036.__r||__fso106036.__b||__fso106036.__c))return __fso106036;}catch(__fse106037){__fsL106033.e=__fse106037;var __fso106038=undefined(__fsL106033);if(__fso106038&&(__fso106038.__r||__fso106038.__b||__fso106038.__c))return __fso106038;}
}
function sendDeductScan(){var __fsL106033={__this:this,__args:arguments};var __hs=[__fsc106039];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106033);if(__o&&__o.__r)return __o.v}}
/* 结账扣/快照：包装 finishCheckoutNow */
var _finish0=finishCheckoutNow;
function __fsc106041(__fsL106040){
ensureStockCfg();
__fsL106040.items=([]);
try{__fsL106040.items=coItems()}catch(e){}
__fsL106040.beforeBills=((S.bills||[]).length);
__fsL106040.auto=(!!S.stockRules.autoDeduct);
__fsL106040.sendMode=(S.stockRules.deductAt==="send");
__fsL106040.plan=((__fsL106040.auto&&(isSimpleStock()||__fsL106040.sendMode))?planStockMoves(__fsL106040.items):[]);
__fsL106040.existing=([]);
__fsL106040.items.forEach(function(it){(it._stkMoves||[]).forEach(function(m){
  __fsL106040.existing.push(JSON.parse(JSON.stringify(m)))})});
if(__fsL106040.auto&&!S.stockRules.allowNegative&&(isSimpleStock()||__fsL106040.sendMode)){
  __fsL106040.short=(stockShortagesPlan(__fsL106040.items));
  if(__fsL106040.short.length){toast("库存不够，结账先停一下："+__fsL106040.short.map(function(n){
    return n.inv.name+" 剩 "+n.inv.qty+n.inv.unit+"、这单要 "+n.qty+n.inv.unit
   }).join("；")+"。补入库再结，或去库存基础设置开「允许负库存」");return {__r:1,v:undefined};}}
__fsL106040.suppress=(__fsL106040.auto&&(isSimpleStock()||__fsL106040.sendMode));
}
function __fsc106042(__fsL106040){
if(__fsL106040.suppress)S.stockRules.autoDeduct=false;
try{_finish0()}finally{if(__fsL106040.suppress)S.stockRules.autoDeduct=true}
if((S.bills||[]).length>__fsL106040.beforeBills){
  __fsL106040.bill=(S.bills[0]);
  __fsL106040.bill.stockMode=stockMode();
  if(__fsL106040.auto&&(isSimpleStock()||__fsL106040.sendMode)){
   execStockMoves(__fsL106040.plan,__fsL106040.items,"结账扣 "+__fsL106040.bill.id);
   __fsL106040.bill.stockMoves=__fsL106040.existing.concat(__fsL106040.plan.map(function(m){
    return {dishId:m.dishId,dishName:m.dishName,invId:m.invId,invName:m.invName,
     qty:m.qty,amt:m.amt||0,gift:!!m.gift,mode:m.mode,itemIdx:m.itemIdx,restored:0,
     batchAlloc:m.batchAlloc||[]}}));
   __fsL106040.bill.stockDeducted=true;
  }else if(__fsL106040.auto){
   /* 标准结账扣：原逻辑已扣，快照按计划记（恢复按快照，不按现成本卡重算） */
   __fsL106040.stdPlan=(planStockMoves(__fsL106040.items));
   __fsL106040._recorded=(Array.isArray(__fsL106040.bill.stockMoves)?__fsL106040.bill.stockMoves:[]);
   __fsL106040.bill.stockMoves=__fsL106040.existing.concat(__fsL106040._recorded.length?__fsL106040._recorded
    :__fsL106040.stdPlan.map(function(m){
    return {dishId:m.dishId,dishName:m.dishName,invId:m.invId,invName:m.invName,
     qty:m.qty,amt:0,gift:!!m.gift,mode:m.mode,itemIdx:m.itemIdx,restored:0,
     batchAlloc:m.batchAlloc||[]}}));
   __fsL106040.bill.stockDeducted=true;
  }else{__fsL106040.bill.stockMoves=[];__fsL106040.bill.stockDeducted=false}
  save()}
}
finishCheckoutNow=function (){var __fsL106040={__this:this,__args:arguments};var __hs=[__fsc106041,__fsc106042];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106040);if(__o&&__o.__r)return __o.v}};
/* 退菜/退款/反结账恢复：优先账单快照（部分退按比例、累计不超扣） */
var _restore0=billStockRestore;
function __fsc106044(__fsL106043){
if(!__fsL106043.items){ /* 无快照整单回库只做一次, 重复调用不重复增库存 */
   if(__fsL106043.b._stkRestoredWhole)return {__r:1,v:undefined};
   __fsL106043.b._stkRestoredWhole=true;return {__r:1,v:(_restore0(__fsL106043.b,__fsL106043.items,__fsL106043.label))};}
if(!__fsL106043.b._stkRestoredServings)__fsL106043.b._stkRestoredServings={};
__fsL106043._clamped=([]);
__fsL106043.items.forEach(function(ri){
   if(ri._idx==null){__fsL106043._clamped.push(ri);return}
   var _orig=(__fsL106043.b.items||[])[ri._idx];
   var _already=__fsL106043.b._stkRestoredServings[ri._idx]||0;
   var _total=__fsL106043.b._stkOrigServings&&__fsL106043.b._stkOrigServings[ri._idx]!=null
    ?__fsL106043.b._stkOrigServings[ri._idx]:(_orig?_orig.qty:ri.qty);
   if(!__fsL106043.b._stkOrigServings)__fsL106043.b._stkOrigServings={};
   __fsL106043.b._stkOrigServings[ri._idx]=_total;
   var _allow=Math.max(0,Math.min(ri.qty||0,_total-_already));
   if(_allow<=0)return;
   __fsL106043.b._stkRestoredServings[ri._idx]=_already+_allow;
   __fsL106043._clamped.push(Object.assign({},ri,{qty:_allow}))});
if(!__fsL106043._clamped.length)return {__r:1,v:undefined};
return {__r:1,v:(_restore0(__fsL106043.b,__fsL106043._clamped,__fsL106043.label))};
}
function __fsc106048(__fsL106043){
__fsL106043.orig=((__fsL106043.__up.b.items||[])[__fsL106043.ri._idx]);
__fsL106043.total=(__fsL106043.__up.b._stkOrigServings[__fsL106043.ri._idx]!=null
    ?__fsL106043.__up.b._stkOrigServings[__fsL106043.ri._idx]
    :((__fsL106043.orig?__fsL106043.orig.qty:__fsL106043.ri.qty)||0)+(__fsL106043.orig?__fsL106043.orig.returnedQty||0:0));
__fsL106043.__up.b._stkOrigServings[__fsL106043.ri._idx]=__fsL106043.total;
__fsL106043.already=(__fsL106043.__up.b._stkRestoredServings[__fsL106043.ri._idx]||0);
__fsL106043.allow=(__fsL106043.total>0?Math.max(0,Math.min(__fsL106043.ri.qty||0,__fsL106043.total-__fsL106043.already)):0);
if(__fsL106043.allow<=0)return {__r:1,v:undefined};
__fsL106043.__up.b._stkRestoredServings[__fsL106043.ri._idx]=__fsL106043.already+__fsL106043.allow;
__fsL106043.frac=(__fsL106043.allow/__fsL106043.total);__fsL106043.lastRet=(__fsL106043.already+__fsL106043.allow>=__fsL106043.total);
}
function __fsc106049(__fsL106043){
__fsL106043.__up.b.stockMoves.forEach(function(m){
    if(m.itemIdx!==__fsL106043.ri._idx)return;
    var left=r3((m.qty||0)-(m.restored||0));if(left<=0)return;
    var dq=__fsL106043.lastRet?left:Math.min(left,r3(m.qty*__fsL106043.frac));if(dq<=0)return;
    var inv=invById(m.invId);if(!inv)return;
    var _rr=invRestoreMove(inv,m,dq);
    m.restored=r3((m.restored||0)+dq);
    if(_rr.untraced>0)__fsL106043.__up.b.stockRestorePending=
     (__fsL106043.__up.b.stockRestorePending||"")+m.dishName
     +" 回库无批次追溯 "+_rr.untraced+" 进待检;";
    stockLedgerAdd("退菜回库",inv,dq,
     (__fsL106043.__up.label||"退款回库")+" "+m.dishName+(m.gift?" · 赠送":"")+" · "+__fsL106043.__up.b.id
     +(_rr.untraced>0?"（无批次追溯部分进待检）":""),
     _rr.amt)})
}
function __fsd106047(Lup,__this,__args,ri){var __fsL106043={__up:Lup,__this:__this,__args:__args};__fsL106043.ri=ri;var __hs=[__fsc106048,__fsc106049];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106043);if(__o&&__o.__r)return __o.v}}
function __fsp106046(__fsL106043){return (function (ri){return __fsd106047(__fsL106043,this,arguments,ri)})}
function __fsc106050(__fsL106043){
if(!__fsL106043.b._stkRestoredServings)__fsL106043.b._stkRestoredServings={};
if(!__fsL106043.b._stkOrigServings)__fsL106043.b._stkOrigServings={};
void((__fsL106043.items).forEach(__fsp106046(__fsL106043)));
if(__fsL106043.b.stockMoves.some(function(m){return m.itemIdx==null}))
   __fsL106043.b.stockRestorePending=(__fsL106043.b.stockRestorePending||"")
    +"部分扣料无菜品级对应(itemIdx缺失)未自动回库,待人工核对;";
return {__r:1,v:undefined};
}
function __fsc106052(__fsL106043){
if(!__fsL106043.b||__fsL106043.b.stockDeducted===false)return {__r:1,v:undefined};
if(__fsL106043.items&&__fsL106043.items.length){ /* 同一批 retItems 直调两次只回一次 */
  __fsL106043.items=__fsL106043.items.filter(function(i){return !i._stockRestored});
  if(!__fsL106043.items.length)return {__r:1,v:undefined};
  __fsL106043.items.forEach(function(i){i._stockRestored=true})}
if(!Array.isArray(__fsL106043.b.stockMoves)||!__fsL106043.b.stockMoves.length){var __fso106045=__fsc106044(__fsL106043);if(__fso106045&&(__fso106045.__r||__fso106045.__b||__fso106045.__c))return __fso106045;}
ensureStockCfg();
}
function __fsc106053(__fsL106043){
if(__fsL106043.items&&__fsL106043.items.length&&__fsL106043.items.every(function(i){return i._idx!=null})
  &&__fsL106043.b.stockMoves.some(function(m){return m.itemIdx!=null})){var __fso106051=__fsc106050(__fsL106043);if(__fso106051&&(__fso106051.__r||__fso106051.__b||__fso106051.__c))return __fso106051;}
__fsL106043._actTot=((__fsL106043.b.items||[]).filter(function(i){
   return i.status!=="returned"})
  .reduce(function(n,i){return n+(i.qty||1)},0));
__fsL106043._retTot=((__fsL106043.items||[]).reduce(function(n,i){
  return n+(i.qty||1)},0));
}
function __fsc106054(__fsL106043){
__fsL106043._isWhole=(!__fsL106043.items||!__fsL106043.items.length
  ||(__fsL106043._actTot>0&&__fsL106043._retTot>=__fsL106043._actTot-0.0001));
if(!__fsL106043._isWhole){
  /* 旧账单扣料无itemIdx: 比例回库多次退会超量/错菜, 不静默恢复 */
  __fsL106043.b.stockRestorePending=(__fsL106043.b.stockRestorePending||"")
   +"退菜无菜品级扣料对应(itemIdx缺失)未自动回库,待人工核对;";
  if(typeof log==="function")log("退菜回库待核",__fsL106043.b.id
   +" 无菜品级扣料对应,部分退未自动回库,待人工核对");
  return {__r:1,v:undefined};}
}
function __fsc106055(__fsL106043){
__fsL106043.b.stockMoves.forEach(function(m){
  var left=r3((m.qty||0)-(m.restored||0));
  if(left<=0)return;
  var inv=invById(m.invId);if(!inv)return;
  var _rr2=invRestoreMove(inv,m,left);
  m.restored=r3((m.restored||0)+left);
  if(_rr2.untraced>0)__fsL106043.b.stockRestorePending=
   (__fsL106043.b.stockRestorePending||"")+m.dishName
   +" 回库无批次追溯 "+_rr2.untraced+" 进待检;";
  stockLedgerAdd("退菜回库",inv,left,
   (__fsL106043.label||"退款回库")+" "+m.dishName+(m.gift?" · 赠送":"")+" · "+__fsL106043.b.id
   +(_rr2.untraced>0?"（无批次追溯部分进待检）":""),
   _rr2.amt)})
}
billStockRestore=function (b,items,label){var __fsL106043={__this:this,__args:arguments};__fsL106043.b=b;__fsL106043.items=items;__fsL106043.label=label;var __hs=[__fsc106052,__fsc106053,__fsc106054,__fsc106055];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106043);if(__o&&__o.__r)return __o.v}};
/* 未结账退菜恢复：行已送单扣过的，按行快照恢复（退菜动作后扫描状态变化） */
function returnedRestoreScan(){
 try{
  var pools=[];
  (S.tables||[]).forEach(function(t){if(t.order)pools.push(t.order)});
  (S.holds||[]).forEach(function(h){if(h.items)pools.push(h.items)});
  var did=false;
  pools.forEach(function(items){items.forEach(function(it){
   if(it.status!=="returned"||!it._stkMoves||!it._stkMoves.length)return;
   it._stkMoves.forEach(function(m){
    var left=r3((m.qty||0)-(m.restored||0));if(left<=0)return;
    var inv=invById(m.invId);if(!inv)return;
    var _rr3=invRestoreMove(inv,m,left);
    m.restored=m.qty;
    stockLedgerAdd("退菜回库",inv,left,
     "退菜回库 "+m.dishName+(m.gift?" · 赠送":"")
     +(_rr3.untraced>0?"（无批次追溯部分进待检）":""),_rr3.amt);
    did=true})})});
  if(did)save();
 }catch(e){}}

/* ---------- O：左栏短名 ---------- */
var RAIL_SHORT={
 "人员设置（工号 / 号码 / 联系方式 / 密码 / 折扣·抹零权限）":"员工设置",
 "统一菜单与价格 · 勾选适用门店":"统一菜单价格",
 "统一菜单与菜谱 · 勾选适用门店":"统一菜谱",
 "统一库存与采购 · 勾选适用门店":"统一库存采购",
 "门店档案与管控力度":"门店档案","近 7 天热卖菜品":"热卖菜品",
 "门店调拨(验货)":"调拨验货","调拨退货(验货)":"退货验货",
 "综合入库(扣税)":"扣税入库","原料供应商定价表":"供应商定价",
 "供应商商城首页图片":"商城图片",
 "部门进销存汇总表":"部门进销存","部门进销存数量表":"进销存数量",
 "部门进销存明细表":"进销存明细","部门进销存统计表":"进销存统计",
 "供应商供货汇总表":"供货汇总","供应商供货类别汇总表":"供货类别汇总",
 "原料收发存明细表":"收发存明细","原料价格变动表":"价格变动",
 "原料采购警戒表":"采购警戒","部门上下限警戒表":"上下限警戒",
 "成本卡查看表":"成本卡表","门店成本分析表":"门店成本",
 "门店日成本分析(采销比)":"日成本分析","类别成本一览分析表":"类别成本分析",
 "菜品销售成本分析表":"销售成本分析","供应商进货品项汇总表":"进货品项汇总",
 "供应商验货校验表":"验货校验","原料定价变动表":"定价变动",
 "原料区间明细表":"区间明细","供应商对账报表":"供应商对账表",
 "半成品加工分析表":"加工分析","商品进销存汇总表":"商品进销存",
 "桌台消费毛利分析表":"桌台毛利分析","储值券积分核销明细":"券积分核销",
 "手动新增会员（开卡）":"新增会员","活动规则与渠道设置":"活动规则",
 "厅面楼层价 / 各客菜 / 品项恢复":"楼层价恢复",
 "客户集团管理账号":"集团账号","动态清理无用数据":"动态清理",
 "系统品牌 🔒 已锁定":"系统品牌","超轻版 / 标准版":"版本模式",
 "到期提醒与自动停用":"到期停用","时间（顶栏时钟）":"顶栏时钟",
 "毛玻璃 / 透明风格（模块 · 按键 · 图标）":"毛玻璃风格",
 "定制品牌参数归档":"品牌归档","备打与品项关联反查":"备打反查",
 "平台未绑定 / 未授权":"平台绑定","外卖菜品上下架 · 外卖价":"上下架外卖价",
 "接单匹配失败明细":"匹配失败","外卖菜品绑定前台":"绑定前台",
 "扫制作单叫号":"扫单叫号",
 "堂食 / 外卖 / 自提占比 · 今日":"堂食外卖占比",
 "预订 · 等位 · 叫号 · 挂单":"预订等位叫号","库存 · 损耗 · 打印":"库存损耗打印",
 "客人 / 店面分网段（VLAN）":"分网段规划","账龄·负债":"账龄负债",
 "小程序授权":"授权","小程序参数":"参数","小程序界面模板":"界面模板",
 "小程序订阅模板":"订阅模板","小程序图片":"图片","小程序色系装修":"色系装修",
 "小程序Loading":"Loading","小程序事件中心":"事件中心",
 "小程序活动管理":"活动管理","小程序分享设置":"分享设置",
 "小程序领取活动":"领取活动","小程序底部菜单":"底部菜单",
 "小程序中转页":"中转页","小程序会员中心":"会员中心",
 "小程序优惠券活动":"优惠券活动","小程序集点":"集点",
 "小程序界面装修":"界面装修","小程序图文页面":"图文页面",
 "小程序排队介绍":"排队介绍","小程序抽奖活动":"抽奖活动","小程序商城":"商城"};
var RAIL_SHORT_BY_ID={"dlSelf":"自营外卖设置","dlPlat-self":"自营外卖概览"};
var RAIL_TIP={
 "员工档案":"添加人员，逐人改工号、号码、联系方式、密码与折扣·抹零权限。",
 "人员设置（工号 / 号码 / 联系方式 / 密码 / 折扣·抹零权限）":
  "逐人改工号、登录号码、联系方式、密码和折扣·抹零上限。",
 "角色设置（职务默认权限，可再改）":"各职务默认能看哪些模块、能做哪些操作，可再改。",
 "沉睡唤醒 · 黑名单 · 家庭/企业卡":"沉睡会员唤醒、黑名单、家庭/企业卡都在这张卡里。",
 "厅面楼层价 / 各客菜 / 品项恢复":"厅面楼层价格系数、各客菜、已删品项恢复。",
 "集团统一设置（勾选适用门店）":"统一设置只对勾选的门店生效。"};
function railFull(s){return String(s||"").replace(/\s+/g," ").trim()}
function __fsc106057(__fsL106056){
if(__fsL106056.id&&RAIL_SHORT_BY_ID[__fsL106056.id])return {__r:1,v:(RAIL_SHORT_BY_ID[__fsL106056.id])};
__fsL106056.f=(railFull(__fsL106056.s));
if(RAIL_SHORT[__fsL106056.f])return {__r:1,v:(RAIL_SHORT[__fsL106056.f])};
if(/老板AI管家免费试用/.test(__fsL106056.f))return {__r:1,v:("AI管家试用")};
if(/还没有账号/.test(__fsL106056.f))return {__r:1,v:("申请开通")};
if(__fsL106056.f==="waitNowBar"||/正在叫号/.test(__fsL106056.f))return {__r:1,v:("叫号")};
if(/^未连接/.test(__fsL106056.f))return {__r:1,v:("消息")};
if(/^开始日期/.test(__fsL106056.f))return {__r:1,v:("账单查询")};
if(/^单号\s*时间/.test(__fsL106056.f))return {__r:1,v:("账单列表")};
if(/^[a-zA-Z][\w-]*$/.test(__fsL106056.f))return {__r:1,v:("页面")};
__fsL106056.m=__fsL106056.m;
if((__fsL106056.m=__fsL106056.f.match(/^打印机（\d+ 台）$/)))return {__r:1,v:("打印机列表")};
}
function __fsc106058(__fsL106056){
if((__fsL106056.m=__fsL106056.f.match(/^打印记录（\d+ 条）$/)))return {__r:1,v:("打印记录列表")};
if((__fsL106056.m=__fsL106056.f.match(/^菜品设置（\d+ 道）$/)))return {__r:1,v:("菜品列表")};
if(/^菜品分类设置（/.test(__fsL106056.f))return {__r:1,v:("菜品分类")};
if(/^桌台设置 · 桌台管理（/.test(__fsL106056.f))return {__r:1,v:("桌台管理")};
if(/^店面接入设备（/.test(__fsL106056.f))return {__r:1,v:("接入设备")};
if(/^AP网络情况（/.test(__fsL106056.f))return {__r:1,v:("AP网络")};
if(/^网络监控设置向导（/.test(__fsL106056.f))return {__r:1,v:("设置向导")};
if(/^单据编辑 · /.test(__fsL106056.f))return {__r:1,v:(railShort(__fsL106056.f.replace(/^单据编辑 · /,""))+"编辑")};
__fsL106056.x=(__fsL106056.f.replace(/（[^）]*）\s*$/,"").replace(/\([^)]*\)\s*$/,"").trim());
__fsL106056.x=(__fsL106056.x.split(/\s*[·/]\s*/)[0]||__fsL106056.x).trim();
return {__r:1,v:(__fsL106056.x||__fsL106056.f)};
}
function railShort(s,id){var __fsL106056={__this:this,__args:arguments};__fsL106056.s=s;__fsL106056.id=id;var __hs=[__fsc106057,__fsc106058];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106056);if(__o&&__o.__r)return __o.v}}
function railTipOf(full,dataFull){
 var f=railFull(full),d=railFull(dataFull||full);
 return RAIL_TIP[f]||RAIL_TIP[d]||(railShort(d)!==f?f:"")}
function railAttrs(full,dataFull){
 var f=railFull(full),d=railFull(dataFull||full),tip=railTipOf(f,d);
 return ' data-full="'+esc(d)+'" aria-label="'+esc(f)+'"'
  +(tip?' data-tip="'+esc(tip)+'" title="'+esc(tip)+'"':"")}
function railSetAttrs(el,full,id){
 var f=railFull(full),tip=railTipOf(f,f);
 el.setAttribute("data-full",f);el.setAttribute("aria-label",f);
 if(tip){el.setAttribute("data-tip",tip);el.setAttribute("title",tip)}}
function railLabel(full,id){
 return '<span class="rail-label">'+esc(railShort(full,id))+"</span>"}
