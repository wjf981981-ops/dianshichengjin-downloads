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
