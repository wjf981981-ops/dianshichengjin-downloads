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
document.addEventListener("click",function(e){
 var el=e.target.closest&&e.target.closest("[data-mact]");if(!el)return;
 var act=el.getAttribute("data-mact"),ctx=el.getAttribute("data-ctx")||"table";
 var order=moOrder(ctx),c=modeCfg();
 if(act==="call-next"){
  var w=S.queue.filter(function(q){return q.status==="waiting"})[0];
  if(!w){toast("暂无待叫号码");return}
  w.status="called";w.calledAt=nowT();w.calledSeq=Date.now();
  var linked=callPickup(w.num,queueInfoOf(w));save();render();
  toast(linked?"叫号器已叫 "+w.num+" 号":"已语音叫 "+w.num+" 号");return}
 if(act==="hotpot-base"){
  moUpsert(order,"hotpot-base",el.getAttribute("data-n"),
   parseFloat(el.getAttribute("data-p"))||0,1,"锅底");
  log("火锅锅底",el.getAttribute("data-n"));save();render();
  toast(el.getAttribute("data-n")+" 已入单");return}
 if(act==="hotpot-dip"){
  var people=Math.max(1,parseInt(($("#mo-dip-people")||{}).value,10)||1);
  var price=Math.max(0,parseFloat(($("#mo-dip-price")||{}).value)||0);
  c.dipPrice=price;
  moUpsert(order,"hotpot-dip","蘸料",price,people,"蘸料自助 · "+people+"人");
  save();render();toast("蘸料 "+people+"人 "+money(price*people)+" 已入单");return}
 if(act==="hotpot-dip-off"){
  var o2=moOrder(ctx);var idx=o2.findIndex(function(i){return i.key==="hotpot-dip"});
  if(idx>=0)o2.splice(idx,1);save();render();toast("已去掉蘸料");return}
 if(act==="bbq-add"){
  moAddItem(order,el.getAttribute("data-n"),parseFloat(el.getAttribute("data-p"))||0,
   parseInt(el.getAttribute("data-q"),10)||1,"串类");
  save();render();toast(el.getAttribute("data-n")+" ＋"+el.getAttribute("data-q")+"串");return}
 if(act==="bbq-custom"){
  var bn=(($("#mo-bbq-name")||{}).value||"").trim();
  var bp=Math.max(0,parseFloat(($("#mo-bbq-price")||{}).value)||0);
  var bq=Math.max(1,parseInt(($("#mo-bbq-qty")||{}).value,10)||1);
  if(!bn){toast("填串品名");return}
  moAddItem(order,bn,bp,bq,"串类");save();render();toast(bn+" ＋"+bq+"串");return}
 if(act==="bar-cork"){
  var cq=Math.max(1,parseInt(($("#mo-cork-qty")||{}).value,10)||1);
  var cp=Math.max(0,parseFloat(($("#mo-cork-price")||{}).value)||0);
  c.corkPrice=cp;moAddItem(order,"开瓶费",cp,cq,"自带酒开瓶");
  save();render();toast("开瓶费 "+cq+"瓶 "+money(cp*cq)+" 已入单");return}
 if(act==="bar-store"){
  var cust=(($("#mo-bar-customer")||{}).value||"").trim();
  var wine=(($("#mo-bar-wine")||{}).value||"").trim();
  var qty=Math.max(1,parseInt(($("#mo-bar-qty")||{}).value,10)||1);
  if(!cust||!wine){toast("填存酒客人和酒名");return}
  S.barStorage.unshift({id:uid("bar"),customer:cust,
   phone:(($("#mo-bar-phone")||{}).value||"").trim(),wine:wine,qty:qty,remain:qty,
   expire:(($("#mo-bar-expire")||{}).value||""),at:localToday()});
  log("存酒",cust+" "+wine+" "+qty+"瓶");save();render();
  toast(cust+" 存酒 "+wine+" "+qty+"瓶已登记");return}
 if(act==="bar-take"){
  var rec=S.barStorage.filter(function(r){return r.id===el.getAttribute("data-id")})[0];
  if(!rec||rec.remain<=0){toast("这笔存酒已取完");return}
  rec.remain--;
  moUpsert(order,"bar-take-"+rec.id,"取存酒·"+rec.wine,0,1,
   rec.customer+" 存酒取1瓶 · 还剩"+rec.remain+"瓶");
  log("取存酒",rec.customer+" "+rec.wine+" 剩"+rec.remain);save();render();
  toast(rec.wine+" 已取1瓶上桌，还剩 "+rec.remain+" 瓶");return}
 if(act==="buffet-people"){
  var t=tableById(curTable);if(!t)return;
  t.people=Math.max(1,(t.people||1)+(parseInt(el.getAttribute("data-d"),10)||0));
  syncPerPersonFees(t);save();render();toast("自助餐 "+t.people+" 人，已同步入单");return}
 if(act==="buffet-refresh"){render();return}
 if(act==="buffet-care"||act==="buffet-call"||act==="buffet-done"||act==="buffet-clear-done"
  ||act==="buffet-patrol"||act==="buffet-waitcare"||act==="buffet-rate"){
  var bt=tableById(curTable);if(!bt)return;
  if(!Array.isArray(bt.buffetCare))bt.buffetCare=[];
  if(!Array.isArray(bt.buffetSvc))bt.buffetSvc=[];
  if(!Array.isArray(bt.buffetPatrol))bt.buffetPatrol=[];
  if(!Array.isArray(S.buffetWaitCare))S.buffetWaitCare=[];
  var bn=el.getAttribute("data-n")||"";
  if(act==="buffet-care"){
   var ci=bt.buffetCare.indexOf(bn);
   if(ci>=0)bt.buffetCare.splice(ci,1);else bt.buffetCare.push(bn);
   log("自助餐入座关怀",bt.name+" "+bn+(ci>=0?" 取消":" 已备"));
   save();render();toast(bt.name+" "+bn+(ci>=0?" 已取消":" 已备好"));return}
  if(act==="buffet-call"){
   if(bt.buffetSvc.some(function(r){return !r.done&&r.name===bn})){
    toast(bt.name+"「"+bn+"」已在待办里");return}
   bt.buffetSvc.push({id:uid("bsvc"),name:bn,at:nowT(),ts:Date.now(),done:false,doneAt:""});
   log("自助餐服务呼叫",bt.name+" "+bn);
   if(typeof announce==="function")announce("waiter",bt.name+" "+bn);
   save();render();toast(bt.name+" 已呼叫："+bn);return}
  if(act==="buffet-done"){
   var rec=bt.buffetSvc.filter(function(r){return r.id===el.getAttribute("data-id")})[0];
   if(rec&&!rec.done){rec.done=true;rec.doneAt=nowT();
    log("自助餐服务完成",bt.name+" "+rec.name+" "+rec.at+"→"+rec.doneAt)}
   save();render();toast(rec?rec.name+" 已完成":"已完成");return}
  if(act==="buffet-clear-done"){
   bt.buffetSvc=bt.buffetSvc.filter(function(r){return !r.done});
   save();render();toast("已清除已完成服务");return}
  if(act==="buffet-patrol"){
   bt.buffetPatrol.push({at:nowT(),ts:Date.now()});
   log("自助餐巡台",bt.name+" 第"+bt.buffetPatrol.length+"次");
   save();render();toast(bt.name+" 已巡台 "+bt.buffetPatrol.length+" 次");return}
  if(act==="buffet-waitcare"){
   var wi=S.buffetWaitCare.indexOf(bn);
   if(wi>=0)S.buffetWaitCare.splice(wi,1);else S.buffetWaitCare.push(bn);
   log("等位区服务",bn+(wi>=0?" 关闭":" 开启"));
   save();render();toast("等位区"+bn+(wi>=0?" 已关闭":" 已开启"));return}
  if(act==="buffet-rate"){
   bt.buffetRating=bn;
   log("自助餐满意度",bt.name+" "+bn);
   if(bn==="不满意"&&!bt.buffetSvc.some(function(r){return !r.done&&r.name==="店长回访"})){
    bt.buffetSvc.push({id:uid("bsvc"),name:"店长回访",at:nowT(),ts:Date.now(),done:false,doneAt:""})}
   save();render();toast(bt.name+" 满意度："+bn+(bn==="不满意"?"，已生成店长回访待办":""));return}
  return}
 if(act==="tea-item"){milkQuickKey=el.getAttribute("data-k")||"";render();return}
 if(act==="tea-note"){
  var items=order.filter(function(i){return i.status!=="returned"&&!isGiftItem(i)&&!i.modeFee});
  var last=items.filter(function(i){return i.key===el.getAttribute("data-k")})[0]
   ||items.filter(function(i){return i.key===milkQuickKey})[0]||items[items.length-1];
  if(!last){toast("先点一杯");return}
  var g=el.getAttribute("data-g"),n=el.getAttribute("data-n");
  var single=el.getAttribute("data-single")==="1";
  var groupWords={"甜度":["全糖","七分糖","五分糖","三分糖","无糖"],
   "冰量":["正常冰","少冰","去冰","温热","热饮"],"杯型":["中杯","大杯","超大杯"],
   "温度":["热","温热","正常冰","少冰","去冰"],"糖度":["无糖","少糖","标准糖","多糖"],
   "浓度":["标准浓度","加一份浓缩","低因"],"奶类":["牛奶","燕麦奶","豆奶","去奶"]}[g]||[];
  var words=(last.note||"").split(/\s+/).filter(Boolean);
  if(single)words=words.filter(function(w){return groupWords.indexOf(w)<0});
  if(words.indexOf(n)>=0&&!single)words=words.filter(function(w){return w!==n});
  else if(words.indexOf(n)<0)words.push(n);
  last.note=words.join(" ");moTeaRecalc(last);
  if(S.store.mode==="奶茶"){S.milkSpec=S.milkSpec||{};
   if(g==="甜度")S.milkSpec.sweet=n;if(g==="冰量")S.milkSpec.ice=n}
  save();render();
  toast(last.name+" "+money(last.price)+(last.note?" · "+last.note:""));return}
 if(act==="ret-gen"){
  var d=dishById(($("#mo-ret-dish")||{}).value);
  var plu=(($("#mo-ret-plu")||{}).value||"").trim();
  var grams=parseInt(($("#mo-ret-grams")||{}).value,10)||0;
  if(!d){toast("先选称重商品");return}
  if(!/^\d{5}$/.test(plu)){toast("PLU 要填5位数字");return}
  if(grams<1||grams>99999){toast("重量克数填 1-99999");return}
  d.barcode=plu;d.weighed=true;d.weighCodeMode="weight";
  var code=moEan13("20"+plu+String(grams).padStart(5,"0"));
  save();
  var out=$("#mo-ret-code");if(out)out.textContent=code;
  var scan=$("#mo-ret-scan");if(scan)scan.value=code;
  log("称重条码",d.name+" PLU "+plu+" "+grams+"克 "+code);
  toast(d.name+" 称重条码 "+code+"，已填到扫码框");return}
 if(act==="ret-scan"){
  var code2=(($("#mo-ret-scan")||{}).value||"").trim();
  if(!code2){toast("扫或输称重条码");return}
  fastScanAdd(code2);return}
 if(act==="ret-weigh"){
  var d2=dishById(($("#mo-ret-dish")||{}).value);
  var jin=Math.round((parseFloat(($("#mo-ret-jin")||{}).value)||0)*100)/100;
  if(!d2){toast("先选称重商品");return}
  if(jin<=0){toast("填称重斤数");return}
  if(!retailGuard(d2))return;
  addToOrder(S.fastCart,d2,1,"手动称重 "+jin+"斤",jin,null,null);
  save();render();toast(d2.name+" "+jin+"斤 "+money(d2.price*jin)+" 已入单");return}
 if(act==="bakery-tail"){
  var bb=ensureBakery();
  var r=bb.reservations.filter(function(x){return x.id===el.getAttribute("data-id")})[0];
  if(!r)return;
  var tail=Math.round(Math.max(0,(r.amount||0)-(r.deposit||0))*100)/100;
  if(tail<=0){toast("这单已付清");return}
  if(r.tailInCart){toast("尾款已在收银里");return}
  S.fastCart.push({key:uid("i"),dishId:"",name:r.cake+" "+r.size+"尾款",price:tail,qty:1,
   note:"烘焙预订 "+r.customer+" 取货 "+r.pickupDate+" "+r.pickupTime+" · 订金已收 "+money(r.deposit||0),
   status:"new"});
  r.tailInCart=true;
  log("烘焙尾款入收银",r.customer+" "+r.cake+" "+money(tail));
  save();view="fast";curTable=null;render();
  toast(r.cake+"尾款 "+money(tail)+" 已入收银，结账收款");return}
});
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
function dishSimpleDeductOn(d){
 if(!d)return false;
 if(d.simpleDeduct===true)return true;
 if(d.simpleDeduct===false)return false;
 return drinkCat(d)}
function drinkBindDishes(showAll){
 return (S.dishes||[]).filter(function(d){
  return showAll||drinkCat(d)||d.simpleDeduct===true||d.simpleInvId})}
function drinkUnboundCount(){
 return drinkBindDishes(false).filter(function(d){
  return dishSimpleDeductOn(d)&&!(d.simpleInvId&&invById(d.simpleInvId))}).length}
function planStockMoves(items){
 ensureStockCfg();
 if(!S.stockRules.autoDeduct)return [];
 var moves=[];
 (items||[]).forEach(function(it,idx){
  if(!it||it.status==="returned")return;
  if(it._stkMoves)return; /* 已扣行不重扣（送单扣/时机切换） */
  var dish=dishById(it.dishId)
   ||S.dishes.filter(function(d){return d.name===it.name})[0];
  if(!dish)return;
  if(isSimpleStock()){
   if(!dishSimpleDeductOn(dish))return;
   var inv=dish.simpleInvId?invById(dish.simpleInvId):null;
   if(!inv)return;
   moves.push({dishId:dish.id,dishName:it.name,invId:inv.id,invName:inv.name,
    qty:r3((dish.simpleQty||1)*(it.qty||1)),gift:isGiftItem(it),
    mode:"simple",itemIdx:idx,restored:0});
  }else{
   var card=costCardOf(dish);
   if(!card.has){
    if(isRetailMode()&&!isGiftItem(it)){var rinv=retailInvOf(dish);
     if(rinv){var rq=it.weight?it.weight*it.qty:it.qty;
      var rate=unitRate(it.weight?"斤":(dish.unit||rinv.unit),rinv.unit,rinv);
      if(rate==null)rate=1;
      var rdq=r3(rq*rate);
      if(rdq>0)moves.push({dishId:dish.id,dishName:it.name,invId:rinv.id,
       invName:rinv.name,qty:rdq,gift:false,mode:"standard",itemIdx:idx,restored:0})}}
    return}
   var servings=(it.qty||1)*(it.weight?it.weight:1);
   card.items.forEach(function(x){
    if(!x.bound||!x.inv)return;
    var dq=r3(ccEffQty(x)*servings);
    if(dq<=0)return;
    moves.push({dishId:dish.id,dishName:it.name,invId:x.inv.id,
     invName:x.inv.name,qty:dq,gift:isGiftItem(it),mode:"standard",
     itemIdx:idx,restored:0})})}});
 return moves}
function execStockMoves(moves,items,ctx){
 var low=[];
 (moves||[]).forEach(function(m){
  var inv=invById(m.invId);if(!inv||!(m.qty>0))return;
  var _alloc=[];
  var amt=invConsume(inv,m.qty,false,
   {excludeExpired:true,alloc:_alloc});
  m.batchAlloc=_alloc;
  m.amt=r2(amt);
  stockLedgerAdd("售出扣减",inv,-m.qty,
   (m.mode==="simple"?"简易出库 ":"")+m.dishName+" · "+ctx
   +(m.gift?" · 赠送":""),-amt);
  if(items&&items[m.itemIdx]){
   var it=items[m.itemIdx];
   if(!Array.isArray(it._stkMoves))it._stkMoves=[];
   it._stkMoves.push({dishId:m.dishId,dishName:m.dishName,invId:m.invId,
    invName:m.invName,qty:m.qty,amt:m.amt,gift:!!m.gift,mode:m.mode,
    itemIdx:m.itemIdx,restored:0,
    batchAlloc:JSON.parse(JSON.stringify(m.batchAlloc||[]))})}
  if(inv.qty<=inv.warn)low.push(inv.name+"剩"+inv.qty+inv.unit);
  if(S.stockRules.autoSoldout&&inv.qty<=0){
   var d=dishById(m.dishId);
   if(d&&!d.soldout){d.soldout=true;d._autoSoldout=true}}});
 if(low.length&&S.stockRules.warnVoice&&bizSettings().stockWarn)
  try{announce("stock","库存预警，"+low.join("、")+"，请及时补货")}catch(e){}
 return moves}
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
function sendDeductScan(){
 try{
  ensureStockCfg();
  if(!S.stockRules.autoDeduct||S.stockRules.deductAt!=="send")return;
  var pools=[];
  (S.tables||[]).forEach(function(t){if(t.order&&t.order.length)
   pools.push({items:t.order,label:(t.name||t.id||"桌台")+"桌"})});
  (S.holds||[]).forEach(function(h){if(h.items&&h.items.length)
   pools.push({items:h.items,label:"挂单"})});
  var did=false;
  pools.forEach(function(p){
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
   did=true});
  if(did)save();
 }catch(e){}}
/* 结账扣/快照：包装 finishCheckoutNow */
var _finish0=finishCheckoutNow;
finishCheckoutNow=function(){
 ensureStockCfg();
 var items=[];try{items=coItems()}catch(e){}
 var beforeBills=(S.bills||[]).length;
 var auto=!!S.stockRules.autoDeduct;
 var sendMode=S.stockRules.deductAt==="send";
 var plan=(auto&&(isSimpleStock()||sendMode))?planStockMoves(items):[];
 var existing=[];
 items.forEach(function(it){(it._stkMoves||[]).forEach(function(m){
  existing.push(JSON.parse(JSON.stringify(m)))})});
 if(auto&&!S.stockRules.allowNegative&&(isSimpleStock()||sendMode)){
  var short=stockShortagesPlan(items);
  if(short.length){toast("库存不够，结账先停一下："+short.map(function(n){
    return n.inv.name+" 剩 "+n.inv.qty+n.inv.unit+"、这单要 "+n.qty+n.inv.unit
   }).join("；")+"。补入库再结，或去库存基础设置开「允许负库存」");return}}
 var suppress=auto&&(isSimpleStock()||sendMode);
 if(suppress)S.stockRules.autoDeduct=false;
 try{_finish0()}finally{if(suppress)S.stockRules.autoDeduct=true}
 if((S.bills||[]).length>beforeBills){
  var bill=S.bills[0];
  bill.stockMode=stockMode();
  if(auto&&(isSimpleStock()||sendMode)){
   execStockMoves(plan,items,"结账扣 "+bill.id);
   bill.stockMoves=existing.concat(plan.map(function(m){
    return {dishId:m.dishId,dishName:m.dishName,invId:m.invId,invName:m.invName,
     qty:m.qty,amt:m.amt||0,gift:!!m.gift,mode:m.mode,itemIdx:m.itemIdx,restored:0,
     batchAlloc:m.batchAlloc||[]}}));
   bill.stockDeducted=true;
  }else if(auto){
   /* 标准结账扣：原逻辑已扣，快照按计划记（恢复按快照，不按现成本卡重算） */
   var stdPlan=planStockMoves(items);
   var _recorded=Array.isArray(bill.stockMoves)?bill.stockMoves:[];
   bill.stockMoves=existing.concat(_recorded.length?_recorded
    :stdPlan.map(function(m){
    return {dishId:m.dishId,dishName:m.dishName,invId:m.invId,invName:m.invName,
     qty:m.qty,amt:0,gift:!!m.gift,mode:m.mode,itemIdx:m.itemIdx,restored:0,
     batchAlloc:m.batchAlloc||[]}}));
   bill.stockDeducted=true;
  }else{bill.stockMoves=[];bill.stockDeducted=false}
  save()}};
/* 退菜/退款/反结账恢复：优先账单快照（部分退按比例、累计不超扣） */
var _restore0=billStockRestore;
billStockRestore=function(b,items,label){
 if(!b||b.stockDeducted===false)return;
 if(items&&items.length){ /* 同一批 retItems 直调两次只回一次 */
  items=items.filter(function(i){return !i._stockRestored});
  if(!items.length)return;
  items.forEach(function(i){i._stockRestored=true})}
 if(!Array.isArray(b.stockMoves)||!b.stockMoves.length){
  if(!items){ /* 无快照整单回库只做一次, 重复调用不重复增库存 */
   if(b._stkRestoredWhole)return;
   b._stkRestoredWhole=true;return _restore0(b,items,label)}
  /* 无快照部分退: 按行累计已回份数封顶原行份数 */
  if(!b._stkRestoredServings)b._stkRestoredServings={};
  var _clamped=[];
  items.forEach(function(ri){
   if(ri._idx==null){_clamped.push(ri);return}
   var _orig=(b.items||[])[ri._idx];
   var _already=b._stkRestoredServings[ri._idx]||0;
   var _total=b._stkOrigServings&&b._stkOrigServings[ri._idx]!=null
    ?b._stkOrigServings[ri._idx]:(_orig?_orig.qty:ri.qty);
   if(!b._stkOrigServings)b._stkOrigServings={};
   b._stkOrigServings[ri._idx]=_total;
   var _allow=Math.max(0,Math.min(ri.qty||0,_total-_already));
   if(_allow<=0)return;
   b._stkRestoredServings[ri._idx]=_already+_allow;
   _clamped.push(Object.assign({},ri,{qty:_allow}))});
  if(!_clamped.length)return;
  return _restore0(b,_clamped,label)}
 ensureStockCfg();
 /* 按行回库:退哪道菜只回哪道菜的料(新账单stockMoves带itemIdx) */
 if(items&&items.length&&items.every(function(i){return i._idx!=null})
  &&b.stockMoves.some(function(m){return m.itemIdx!=null})){
  if(!b._stkRestoredServings)b._stkRestoredServings={};
  if(!b._stkOrigServings)b._stkOrigServings={};
  items.forEach(function(ri){
   var orig=(b.items||[])[ri._idx];
   /* T292 按累计已退份数封顶原行总份数：真实流程 orig.qty 逐次变小、
      直调多次 orig.qty 不变，两种都退满恰好回全、超退不再回 */
   var total=b._stkOrigServings[ri._idx]!=null
    ?b._stkOrigServings[ri._idx]
    :((orig?orig.qty:ri.qty)||0)+(orig?orig.returnedQty||0:0);
   b._stkOrigServings[ri._idx]=total;
   var already=b._stkRestoredServings[ri._idx]||0;
   var allow=total>0?Math.max(0,Math.min(ri.qty||0,total-already)):0;
   if(allow<=0)return;
   b._stkRestoredServings[ri._idx]=already+allow;
   var frac=allow/total,lastRet=already+allow>=total;
   b.stockMoves.forEach(function(m){
    if(m.itemIdx!==ri._idx)return;
    var left=r3((m.qty||0)-(m.restored||0));if(left<=0)return;
    var dq=lastRet?left:Math.min(left,r3(m.qty*frac));if(dq<=0)return;
    var inv=invById(m.invId);if(!inv)return;
    var _rr=invRestoreMove(inv,m,dq);
    m.restored=r3((m.restored||0)+dq);
    if(_rr.untraced>0)b.stockRestorePending=
     (b.stockRestorePending||"")+m.dishName
     +" 回库无批次追溯 "+_rr.untraced+" 进待检;";
    stockLedgerAdd("退菜回库",inv,dq,
     (label||"退款回库")+" "+m.dishName+(m.gift?" · 赠送":"")+" · "+b.id
     +(_rr.untraced>0?"（无批次追溯部分进待检）":""),
     _rr.amt)})});
  if(b.stockMoves.some(function(m){return m.itemIdx==null}))
   b.stockRestorePending=(b.stockRestorePending||"")
    +"部分扣料无菜品级对应(itemIdx缺失)未自动回库,待人工核对;";
  return}
 var _actTot=(b.items||[]).filter(function(i){
   return i.status!=="returned"})
  .reduce(function(n,i){return n+(i.qty||1)},0);
 var _retTot=(items||[]).reduce(function(n,i){
  return n+(i.qty||1)},0);
 var _isWhole=!items||!items.length
  ||(_actTot>0&&_retTot>=_actTot-0.0001);
 if(!_isWhole){
  /* 旧账单扣料无itemIdx: 比例回库多次退会超量/错菜, 不静默恢复 */
  b.stockRestorePending=(b.stockRestorePending||"")
   +"退菜无菜品级扣料对应(itemIdx缺失)未自动回库,待人工核对;";
  if(typeof log==="function")log("退菜回库待核",b.id
   +" 无菜品级扣料对应,部分退未自动回库,待人工核对");
  return}
 b.stockMoves.forEach(function(m){
  var left=r3((m.qty||0)-(m.restored||0));
  if(left<=0)return;
  var inv=invById(m.invId);if(!inv)return;
  var _rr2=invRestoreMove(inv,m,left);
  m.restored=r3((m.restored||0)+left);
  if(_rr2.untraced>0)b.stockRestorePending=
   (b.stockRestorePending||"")+m.dishName
   +" 回库无批次追溯 "+_rr2.untraced+" 进待检;";
  stockLedgerAdd("退菜回库",inv,left,
   (label||"退款回库")+" "+m.dishName+(m.gift?" · 赠送":"")+" · "+b.id
   +(_rr2.untraced>0?"（无批次追溯部分进待检）":""),
   _rr2.amt)})};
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
function railShort(s,id){
 if(id&&RAIL_SHORT_BY_ID[id])return RAIL_SHORT_BY_ID[id];
  var f=railFull(s);if(RAIL_SHORT[f])return RAIL_SHORT[f];
  if(/老板AI管家免费试用/.test(f))return "AI管家试用";
  if(/还没有账号/.test(f))return "申请开通";
  if(f==="waitNowBar"||/正在叫号/.test(f))return "叫号";
  if(/^未连接/.test(f))return "消息";
  if(/^开始日期/.test(f))return "账单查询";
  if(/^单号\s*时间/.test(f))return "账单列表";
  if(/^[a-zA-Z][\w-]*$/.test(f))return "页面";
 var m;
 if((m=f.match(/^打印机（\d+ 台）$/)))return "打印机列表";
 if((m=f.match(/^打印记录（\d+ 条）$/)))return "打印记录列表";
 if((m=f.match(/^菜品设置（\d+ 道）$/)))return "菜品列表";
 if(/^菜品分类设置（/.test(f))return "菜品分类";
 if(/^桌台设置 · 桌台管理（/.test(f))return "桌台管理";
 if(/^店面接入设备（/.test(f))return "接入设备";
 if(/^AP网络情况（/.test(f))return "AP网络";
 if(/^网络监控设置向导（/.test(f))return "设置向导";
 if(/^单据编辑 · /.test(f))return railShort(f.replace(/^单据编辑 · /,""))+"编辑";
 var x=f.replace(/（[^）]*）\s*$/,"").replace(/\([^)]*\)\s*$/,"").trim();
 x=(x.split(/\s*[·/]\s*/)[0]||x).trim();
 return x||f}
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
