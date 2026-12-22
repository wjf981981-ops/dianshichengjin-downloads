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
function modeOpsHtml(ctx,t){
 var m=S.store.mode,c=modeCfg(),order=ctx==="fast"?S.fastCart:(t?t.order:[]);
 if(m==="火锅"){
  var base=order.filter(function(i){return i.key==="hotpot-base"})[0];
  var dip=order.filter(function(i){return i.key==="hotpot-dip"})[0];
  return moPanel("火锅 · 锅底蘸料",
   '<div class="row" style="margin-top:10px;flex-wrap:wrap">'
   +MO_BASES.map(function(b){return '<button class="btn'+(base&&base.name===b[0]?" pri":"")
     +'" data-mact="hotpot-base" data-ctx="'+ctx+'" data-n="'+b[0]+'" data-p="'+b[1]+'">'
     +b[0]+" "+money(b[1])+"</button>"}).join("")+'</div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap"><span>蘸料</span>'
   +'<input id="mo-dip-people" type="number" min="1" style="width:80px" aria-label="蘸料人数" value="'
   +(dip?dip.qty:(t?t.people:2))+'"><span>人 ×</span>'
   +'<input id="mo-dip-price" type="number" min="0" step="0.5" style="width:80px" aria-label="蘸料单价" value="'+c.dipPrice+'">'
   +'<span>元/人</span><button class="btn pri" data-mact="hotpot-dip" data-ctx="'+ctx+'">蘸料入单</button>'
   +(dip?'<button class="btn" data-mact="hotpot-dip-off" data-ctx="'+ctx+'">不要蘸料</button>':"")
   +'</div>'+(base?'<div class="muted" style="margin-top:8px">已选锅底：'+esc(base.name)+" "+money(base.price)+'</div>':""))}
 if(m==="烧烤"){
  return moPanel("烧烤 · 串类",
   MO_SKEWERS.map(function(s){
    var inOrder=order.filter(function(i){return i.name===s[0]&&i.status!=="returned"})
      .reduce(function(a,i){return a+i.qty},0);
    return '<div class="row" style="margin-top:8px"><span class="grow"><b>'+s[0]+'</b> '
     +money(s[1])+'/串'+(inOrder?' <span class="badge b-busy">已点 '+inOrder+' 串</span>':"")+'</span>'
     +'<button class="btn" data-mact="bbq-add" data-ctx="'+ctx+'" data-n="'+s[0]+'" data-p="'+s[1]+'" data-q="1">＋1串</button>'
     +'<button class="btn" data-mact="bbq-add" data-ctx="'+ctx+'" data-n="'+s[0]+'" data-p="'+s[1]+'" data-q="10">＋10串</button></div>'}).join("")
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'
   +'<input id="mo-bbq-name" class="grow" placeholder="其它串品名" aria-label="其它串品名">'
   +'<input id="mo-bbq-price" type="number" min="0" step="0.5" style="width:90px" placeholder="元/串" aria-label="串单价">'
   +'<input id="mo-bbq-qty" type="number" min="1" style="width:80px" value="5" aria-label="串数量">'
   +'<button class="btn pri" data-mact="bbq-custom" data-ctx="'+ctx+'">加串</button></div>'
   +'<div class="muted" style="margin-top:8px">辣度、烤法点购物车里串品名展开选。</div>')}
 if(m==="酒吧"){
  var list=S.barStorage.filter(function(r){return r.remain>0});
  return moPanel("酒吧 · 存酒开瓶",
   '<div class="row" style="margin-top:10px;flex-wrap:wrap"><span>自带酒开瓶费</span>'
   +'<input id="mo-cork-qty" type="number" min="1" style="width:70px" value="1" aria-label="开瓶瓶数"><span>瓶 ×</span>'
   +'<input id="mo-cork-price" type="number" min="0" step="1" style="width:80px" value="'+c.corkPrice+'" aria-label="开瓶费单价">'
   +'<span>元/瓶</span><button class="btn pri" data-mact="bar-cork" data-ctx="'+ctx+'">开瓶费入单</button></div>'
   +'<div class="cols" style="margin-top:12px">'
   +'<label class="f"><span>存酒客人</span><input id="mo-bar-customer" aria-label="存酒客人" placeholder="姓名"></label>'
   +'<label class="f"><span>客人电话</span><input id="mo-bar-phone" aria-label="存酒电话" placeholder="手机号"></label>'
   +'<label class="f"><span>酒名</span><input id="mo-bar-wine" aria-label="存酒酒名" placeholder="如 轩尼诗VSOP"></label>'
   +'<label class="f"><span>存酒瓶数</span><input id="mo-bar-qty" type="number" min="1" value="1" aria-label="存酒瓶数"></label>'
   +'<label class="f"><span>存酒到期</span><input id="mo-bar-expire" type="date" aria-label="存酒到期"></label></div>'
   +'<div class="row"><button class="btn pri" data-mact="bar-store" data-ctx="'+ctx+'">登记存酒</button>'
   +'<span class="muted">在存 '+list.length+' 笔</span></div>'
   +(list.length?list.map(function(r){
     return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow"><b>'+esc(r.wine)+'</b> 剩 '+r.remain+'/'+r.qty+' 瓶<br>'
      +'<span class="muted">'+esc(r.customer)+(r.phone?" "+esc(maskPhone(r.phone)):"")
      +(r.expire?" · 到期 "+esc(r.expire):"")+' · 存于 '+esc(r.at||"")+'</span></span>'
      +'<button class="btn" data-mact="bar-take" data-ctx="'+ctx+'" data-id="'+r.id+'">取1瓶上桌</button></div>'}).join("")
     :'<p class="muted">暂无在存酒，客人喝不完登记在这里，下次来取。</p>'))}
 if(m==="自助餐"){
  if(ctx!=="table"||!t)return moPanel("自助餐 · 计时与服务",'<p class="muted" style="margin-top:8px">自助餐在桌台开台按人数收费计时。</p>');
  var cfg=gapCfg(),mins=+cfg.buffetMinutes||120;
  var el=t.openedAtISO?Math.max(0,Math.floor((Date.now()-new Date(t.openedAtISO).getTime())/60000)):0;
  var left=mins-el,over=left<0?Math.ceil(-left/30):0;
  if(!Array.isArray(t.buffetCare))t.buffetCare=[];
  if(!Array.isArray(t.buffetSvc))t.buffetSvc=[];
  if(!Array.isArray(t.buffetPatrol))t.buffetPatrol=[];
  if(!Array.isArray(S.buffetWaitCare))S.buffetWaitCare=[];
  var careItems=["热毛巾","围裙","发绳","眼镜布","手机袋","儿童座椅","儿童餐具","老人关怀","孕妇关怀","生日客人"];
  var callItems=["加汤加水","换骨碟","撤空盘","补餐具","补纸巾","桌面清理","打包盒","叫服务员","生日服务","帮忙拍照"];
  var waitItems=["小吃饮料","美甲","棋牌充电","儿童区","等位热毛巾"];
  var pend=t.buffetSvc.filter(function(r){return !r.done});
  var doneN=t.buffetSvc.length-pend.length;
  var lastPatrol=t.buffetPatrol.length?t.buffetPatrol[t.buffetPatrol.length-1]:null;
  var nextPatrolTs=(lastPatrol?lastPatrol.ts:(t.openedAtISO?new Date(t.openedAtISO).getTime():Date.now()))+15*60000;
  var patrolOver=Date.now()>nextPatrolTs;
  var chip=function(act,name,on){return '<button class="btn'+(on?" pri":"")+'" style="min-height:44px;padding:8px 16px;font-size:15px" data-mact="'+act+'" data-n="'+name+'" aria-pressed="'+!!on+'">'+(on?"✓ ":"")+name+'</button>'};
  var sec=function(title,inner){return '<div style="margin-top:14px"><b style="font-size:16px">'+title+'</b>'
   +'<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:8px">'+inner+'</div></div>'};
  return moPanel("自助餐 · 计时与服务",
   '<div class="row" style="margin-top:10px;flex-wrap:wrap"><span>开台 '+esc(t.openedAt||"—")
   +' · 限时 '+mins+' 分钟 · 已用 <b>'+el+'</b> 分钟 · '
   +(left>=0?'还剩 <b>'+left+'</b> 分钟':'<b style="color:#c93b32">已超时 '+(-left)+' 分钟（'+over+' 个30分钟/人）</b>')
   +'</span></div>'
   +'<div class="row" style="margin-top:10px"><span>人数 '+money(cfg.buffetPrice||98)+'/人</span>'
   +'<button class="btn" data-mact="buffet-people" data-d="-1" aria-label="减少人数">−</button>'
   +'<b style="min-width:36px;text-align:center">'+t.people+' 人</b>'
   +'<button class="btn" data-mact="buffet-people" data-d="1" aria-label="增加人数">＋</button>'
   +'<button class="btn" data-mact="buffet-refresh">刷新计时</button></div>'
   +'<div class="muted" style="margin-top:8px">超时每30分钟加收 '+money(cfg.buffetOverPer30||0)+'/人，结账自动入单；改人数自动同步自助餐行。</div>'
   +sec("入座关怀",careItems.map(function(n){return chip("buffet-care",n,t.buffetCare.indexOf(n)>=0)}).join(""))
   +sec("服务呼叫",callItems.map(function(n){return chip("buffet-call",n,false)}).join(""))
   +'<div style="margin-top:12px;padding:12px 16px;border:1.5px solid #c9a86a;box-shadow:0 0 0 2px #fff,0 0 0 3px rgba(201,168,106,.45);border-radius:12px">'
   +'<div class="row"><b style="font-size:16px">服务待办 '+pend.length+' 件</b><span class="grow"></span>'
   +(doneN?'<span class="muted">已完成 '+doneN+' 件</span><button class="btn" data-mact="buffet-clear-done">清除已完成</button>':"")
   +'</div>'
   +(pend.length?pend.map(function(r){
      var waitMin=Math.max(0,Math.floor((Date.now()-r.ts)/60000));
      return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
       +'<span class="grow"><b style="font-size:16px">'+esc(r.name)+'</b> '
       +'<span class="muted">'+esc(r.at)+' 呼叫 · 已等 '+waitMin+' 分钟</span></span>'
       +'<button class="btn pri" data-mact="buffet-done" data-id="'+r.id+'">完成</button></div>'}).join("")
     :'<p class="muted" style="margin:8px 0 0">暂无待办，客人有需要点上面服务呼叫。</p>')
   +'</div>'
   +sec("巡台（每15分钟）",
     '<span style="font-size:15px">已巡 <b>'+t.buffetPatrol.length+'</b> 次'
     +(lastPatrol?' · 上次 '+esc(lastPatrol.at):"")
     +' · 下次 <b'+(patrolOver?' style="color:#c93b32"':"")+'>'
     +new Date(nextPatrolTs).toTimeString().slice(0,5)+(patrolOver?"（已到时）":"")+'</b></span>'
     +'<button class="btn pri" data-mact="buffet-patrol">巡台一次</button>')
   +sec("等位区服务",waitItems.map(function(n){return chip("buffet-waitcare",n,S.buffetWaitCare.indexOf(n)>=0)}).join(""))
   +sec("用餐满意度",["满意","一般","不满意"].map(function(n){return chip("buffet-rate",n,t.buffetRating===n)}).join(""))
   )}
 if(m==="奶茶"){
  var items=order.filter(function(i){return i.status!=="returned"&&!isGiftItem(i)&&!i.modeFee});
  var last=items.filter(function(i){return i.key===milkQuickKey})[0]||items[items.length-1];
  var words=last?(last.note||"").split(/\s+/).filter(Boolean):[];
  var _ms=S.milkSpec||{};
  var _def={"甜度":_ms.sweet||"五分糖","冰量":(_ms.ice==="常温"?"温热":_ms.ice)||"少冰","杯型":"中杯"};
  var groups=[["甜度",["全糖","七分糖","五分糖","三分糖","无糖"],1],
   ["冰量",["正常冰","少冰","去冰","温热","热饮"],1],
   ["加料",["加珍珠","加椰果","加布丁","加奶盖","加芋圆"],0],
   ["杯型",["中杯","大杯"],1]];
  var _on=function(g,n){return words.indexOf(n)>=0
   ||(!g[1].some(function(x){return words.indexOf(x)>=0})&&_def[g[0]]===n)};
  return '<div style="margin:0 0 12px;padding:12px 14px;border:1.5px solid #c9a86a;'
   +'box-shadow:0 0 0 2px #fff,0 0 0 3px rgba(201,168,106,.45);border-radius:14px">'
   +'<div class="row"><b style="font-size:16px">甜度冰量加料杯型</b><span class="grow"></span>'
   +'<span class="muted">'+(last?esc(last.name)+" "+money(last.price):"先点一杯饮品")+'</span></div>'
   +(items.length>1?'<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'
     +items.map(function(i){return '<button class="btn'+(last&&i.key===last.key?" pri":"")
       +'" style="padding:5px 12px;min-height:36px" data-mact="tea-item" data-k="'+esc(i.key)+'">'
       +esc(i.name)+'</button>'}).join("")+'</div>':"")
   +groups.map(function(g){
     return '<div style="display:flex;align-items:flex-start;gap:8px;margin-top:9px">'
      +'<b style="flex:0 0 34px;padding-top:7px;font-size:14px">'+g[0]+'</b>'
      +'<div class="note-chips" style="gap:6px">'
      +g[1].map(function(n){return '<button class="note-chip'+(_on(g,n)?" on":"")
        +'" style="padding:6px 12px;font-size:14px;min-height:38px" data-mact="tea-note" data-ctx="'+ctx
        +'" data-k="'+(last?esc(last.key):"")+'" data-g="'+g[0]+'" data-n="'+n
        +'" data-single="'+g[2]+'" aria-pressed="'+_on(g,n)+'">'+n
        +(g[0]==="加料"?" +"+money(c.teaAddon):n==="大杯"?" +"+money(c.teaLarge):"")
        +'</button>'}).join("")+'</div></div>'}).join("")+'</div>'}
 if(m==="咖啡"){
  var citems=order.filter(function(i){return i.status!=="returned"&&!isGiftItem(i)&&!i.modeFee});
  var clast=citems[citems.length-1];
  var cwords=clast?(clast.note||"").split(/\s+/).filter(Boolean):[];
  var cgroups=[["杯型",[["中杯",0],["大杯",3],["超大杯",6]],1],
   ["温度",[["热",0],["温热",0],["正常冰",0],["少冰",0],["去冰",0]],1],
   ["糖度",[["无糖",0],["少糖",0],["标准糖",0],["多糖",0]],1],
   ["浓度",[["标准浓度",0],["加一份浓缩",5],["低因",0]],1],
   ["奶类",[["牛奶",0],["燕麦奶",3],["豆奶",3],["去奶",0]],1],
   ["加料",[["加奶油",3],["加焦糖糖浆",2],["加香草糖浆",2],["加珍珠",3]],0]];
  return moPanel("咖啡 · 规格加料",
   '<div class="muted" style="margin-top:8px">'+(clast?"正在调：<b>"+esc(clast.name)+"</b> "+money(clast.price)
     +(cwords.length?" · "+esc(cwords.join(" ")):""):"先点一杯，再选杯型冷热糖度浓度奶类加料")+'</div>'
   +cgroups.map(function(g){
     return '<div class="note-group" style="margin-top:8px"><b>'+g[0]+'</b><div class="note-chips">'
      +g[1].map(function(n){return '<button class="note-chip'+(cwords.indexOf(n[0])>=0?" on":"")
        +'" data-mact="tea-note" data-ctx="'+ctx+'" data-g="'+g[0]+'" data-n="'+n[0]
        +'" data-single="'+g[2]+'" aria-pressed="'+(cwords.indexOf(n[0])>=0)+'">'+n[0]
        +(n[1]?" +"+money(n[1]):"")+'</button>'}).join("")+'</div></div>'}).join(""))}
 if(m==="零售"){
  if(ctx!=="fast")return "";
  var weighed=S.dishes.filter(function(d){return d.weighed||d.barcode});
  var opts=(weighed.length?weighed:S.dishes).map(function(d){
   return '<option value="'+d.id+'">'+esc(d.name)+" "+money(d.price)+"/"+esc(d.unit||"斤")
    +(d.barcode?" · PLU "+esc(d.barcode):" · 未绑PLU")+'</option>'}).join("");
  return moPanel("零售 · 称重条码",
   '<div class="cols" style="margin-top:10px">'
   +'<label class="f"><span>称重商品</span><select id="mo-ret-dish" aria-label="称重商品">'+opts+'</select></label>'
   +'<label class="f"><span>PLU（5位）</span><input id="mo-ret-plu" maxlength="5" inputmode="numeric" aria-label="PLU" placeholder="如 10001"></label>'
   +'<label class="f"><span>重量（克）</span><input id="mo-ret-grams" type="number" min="1" value="500" aria-label="称重克数"></label></div>'
   +'<div class="row" style="flex-wrap:wrap"><button class="btn pri" data-mact="ret-gen">绑定PLU并生成称重条码</button>'
   +'<b id="mo-ret-code" style="font-size:18px"></b></div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'
   +'<input id="mo-ret-scan" class="grow" placeholder="扫称重条码 / 输条码" aria-label="称重条码输入">'
   +'<button class="btn pri" data-mact="ret-scan">扫码入单</button></div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap"><span>手动称重</span>'
   +'<input id="mo-ret-jin" type="number" min="0" step="0.05" style="width:100px" value="1" aria-label="手动称重斤数"><span>斤</span>'
   +'<button class="btn" data-mact="ret-weigh">称重入单</button></div>')}
 if(m==="烘焙"){
  var bb=ensureBakery();
  var pend=bb.reservations.filter(function(r){return r.status==="待制作"||r.status==="制作中"||r.status==="待取货"});
  return moPanel("烘焙 · 预订取货",
   '<div class="row" style="margin-top:10px"><span class="muted">待制作/待取货 '+pend.length+' 单</span>'
   +'<span class="grow"></span><button class="btn pri" data-act="go" data-v="bakery">去烘焙中心预订</button></div>'
   +pend.slice(0,5).map(function(r){
     var tail=Math.max(0,(r.amount||0)-(r.deposit||0));
     return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow"><b>'+esc(r.cake)+" "+esc(r.size)+'</b> '+esc(r.status)
      +'<br><span class="muted">'+esc(r.customer)+" · 取货 "+esc(r.pickupDate)+" "+esc(r.pickupTime)
      +" · 尾款 "+money(tail)+(r.tailInCart?"（已入收银）":"")+'</span></span>'
      +(tail>0&&!r.tailInCart?'<button class="btn" data-mact="bakery-tail" data-id="'+r.id+'">尾款入收银</button>':"")
      +'</div>'}).join(""))}
 return ""}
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
