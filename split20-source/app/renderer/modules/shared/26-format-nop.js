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
/* 兜底：任何左栏按钮（后插入/页签等）统一短名+说明，去同栏重复短名（保留首个） */
function nopRailShorten(){
 var rails=$$(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
 rails.forEach(function(rail){
  try{railSpacerApply(rail)}catch(_e){}
  var seen={};
  Array.prototype.forEach.call(rail.querySelectorAll("button"),function(b){
   if(b.classList.contains("menu-plus"))return;
   var full=b.getAttribute("data-full")||railFull(b.textContent);
   if(!full)return;
   var _fk=b.getAttribute("data-fold-rail")||"";
   var _fid=_fk.indexOf("||")>=0?_fk.split("||")[1].split("|")[0]:"";
   var short=railShort(full,_fid);
   var label=b.querySelector(".rail-label");
   if(!label){
    /* 只改纯文字按钮；带图标/计数徽标的不动结构，只加说明 */
    if(b.children.length===0)b.innerHTML=railLabel(full,_fid);
    else if(b.children.length===1&&b.children[0].tagName==="SPAN"
     &&railFull(b.children[0].textContent)===full)
     b.children[0].outerHTML=railLabel(full,_fid);
   }else if(railFull(label.textContent)!==short
    &&/[一-鿿]/.test(full))label.textContent=short;
   if(!b.getAttribute("data-full"))railSetAttrs(b,full);
   var key=short+"|"+(b.getAttribute("data-act")||"")+"|"
    +(b.getAttribute("data-v")||b.getAttribute("data-fold-rail")
      ||b.getAttribute("data-fold-cat")||b.getAttribute("data-card-pick")||"");
   var dupKey=short;
   if(seen[dupKey]&&seen[dupKey]!==b
    &&b.classList.contains("cat-sub")
    &&seen[dupKey].classList.contains("cat-btn")
    &&railFull(seen[dupKey].getAttribute("data-full")||"")===full){
    b.style.display="none";b.setAttribute("data-nop-dup","1")}
   else if(!seen[dupKey])seen[dupKey]=b;
  });
  /* 附加子项稳定缓存（门禁2026-12-20）：总览/附加组子项随当前页出现消失，
     消失会把下面点中按钮顶上去。记住后每页补齐，左栏结构稳定 */
  try{
   if(!window._nopSubCache)window._nopSubCache={};
   var _ncKey=(typeof view!=="undefined"?view:"")+"|"+rail.className;
   var _nc=window._nopSubCache[_ncKey]||(window._nopSubCache[_ncKey]={});
   Array.prototype.forEach.call(
    rail.querySelectorAll(".cat-sub[data-nop-page]"),function(b){
     var _box=b.closest("[data-nop-box]");
     var _fold=b.closest("[data-fold-subs]");
     _nc[b.getAttribute("data-nop-page")]={
      label:b.getAttribute("data-full")||railFull(b.textContent),
      box:_box?_box.getAttribute("data-nop-box"):null,
      fold:_fold?_fold.getAttribute("data-fold-subs"):null}});
   Object.keys(_nc).forEach(function(k){
    if(rail.querySelector('[data-nop-page="'+k.replace(/"/g,"")+'"]'))return;
    var rec=_nc[k];
    var nb=document.createElement("button");
    nb.className="cat-sub";nb.innerHTML=railLabel(rec.label);
    railSetAttrs(nb,rec.label);
    nb.setAttribute("data-nop-page",k);
    if(rec.box==="top"){
     var tbox=rail.querySelector('[data-nop-box="top"]');
     if(!tbox){tbox=document.createElement("div");
      tbox.className="cat-subs fold-cat-subs";
      tbox.setAttribute("data-nop-box","top");tbox.style.display="flex";
      var _fc=rail.querySelector(".fold-cat-btn,.cat-btn");
      if(_fc)rail.insertBefore(tbox,_fc);
      else rail.insertBefore(tbox,rail.firstChild)}
     tbox.style.display="flex";tbox.appendChild(nb);
    }else if(rec.fold){
     var fb=rail.querySelector('[data-fold-subs="'+rec.fold.replace(/"/g,"")+'"]');
     if(fb)fb.appendChild(nb);
    }else{
     var bbox=rail.querySelector('[data-nop-box="1"]');
     if(!bbox){bbox=document.createElement("div");
      bbox.className="cat-subs fold-cat-subs";
      bbox.setAttribute("data-nop-box","1");bbox.style.display="flex";
      rail.appendChild(bbox)}
     bbox.appendChild(nb)}});
  }catch(_ncErr){}
  /* 多组同时展开（门禁2026-12-20：点下面分类，上面展开组不收回，
     点中按钮原地不动；再点已展开大类只收起自己，左栏可滚） */
  if(!window._railAcc)window._railAcc={};
  var _railIdx=Array.prototype.indexOf.call(rails,rail);
  var _groups=[],_curG=null;
  Array.prototype.forEach.call(rail.querySelectorAll("button"),function(b){
   var isSub=(b.classList.contains("cat-sub")&&!b.classList.contains("rail-merged"))
    ||b.getAttribute("data-act")==="res-jump";
   if(!isSub){_curG={head:b,subs:[],key:(typeof view!=="undefined"?view:"")+"|"+_railIdx+"|"+railFull(b.textContent)};
    _groups.push(_curG)}
   else if(_curG)_curG.subs.push(b)});
  _groups.forEach(function(g){
   /* 初始只展开选中大类：子项 .on 只是默认选中项（如会员报表默认报表），
      不能把未选中的大类也撑开，不然点它反而收起 */
   if(!(g.key in window._railAcc))
    window._railAcc[g.key]=g.head.classList.contains("on")});
  /* 多组同开不收回别组：每组开合只由自己的 _railAcc 决定 */
  _groups.forEach(function(g){
   var open=!!window._railAcc[g.key];
   if(g.subs.length)g.head.setAttribute("aria-expanded",open?"true":"false");
   else g.head.removeAttribute("aria-expanded");
   g.subs.forEach(function(x){
    if(!x.getAttribute("data-nop-dup"))x.style.display=open?"":"none"});
   /* 子项容器跟组一起收：里面还有入会/资产等分组头，只藏按钮会露头 */
   var _boxes=[];
   g.subs.forEach(function(x){
    var bx=x.closest&&x.closest(".fold-cat-subs,.cat-subs");
    if(bx&&_boxes.indexOf(bx)<0)_boxes.push(bx)});
   var _next=g.head.nextElementSibling;
   if(_next&&_next.classList&&(_next.classList.contains("fold-cat-subs")
    ||_next.classList.contains("cat-subs"))&&_boxes.indexOf(_next)<0)
    _boxes.push(_next);
   _boxes.forEach(function(bx){
    var _bxOpen=open&&Array.prototype.some.call(
     bx.querySelectorAll("button"),function(x){return x.style.display!=="none"});
    bx.style.display=_bxOpen?"flex":"none"})});
   /* 点击只走下面 document 委托一处，不再给每个按钮绑监听，
      两处都切换会互相抵消、还延迟60ms才动，看着像乱跳 */
 });
 /* 顶部窗口标签短名 */
 $$(".open-tabs button").forEach(function(b){
  var full=b.getAttribute("data-full")||railFull(b.textContent);
  if(full&&b.children.length===0){b.innerHTML=railLabel(full);railSetAttrs(b,full)}});
}

/* 左栏保位（老公2026-12-20 17:32：中间距离这么大，不要大空档）：
   只靠滚动补偿锚定点中按钮，绝不用等高占位/整栏移位换不动；
   按钮紧凑连续排列，组间只有正常间距。补偿不足时按钮随收起上移，
   这是只开一组手风琴的自然结果，不留空白。 */
function railSpacerKey(rail){return (typeof view!=="undefined"?view:"")+"|"+rail.className}
function railSpacerGet(rail){
 if(!window._railSpacer)window._railSpacer={};
 var k=railSpacerKey(rail);
 if(!window._railSpacer[k])window._railSpacer[k]={top:0,bottom:0};
 return window._railSpacer[k]}
function railSpacerApply(rail){
 /* 清掉旧版占位残留（重渲染/旧状态），不新增任何占位 */
 try{var sp=railSpacerGet(rail);sp.top=0;sp.bottom=0;sp.shift=0;sp.before=null;
  rail.querySelectorAll(".rail-spacer-top,.rail-spacer-bottom")
   .forEach(function(el){el.remove()});
  if(rail.style.marginTop)rail.style.marginTop="";
 }catch(e){}}
function railSpacerSet(rail,top,bottom){railSpacerApply(rail)}
function railAnchorFix(rail,btn,anchorTop){
 try{if(!rail||!btn||!btn.getClientRects().length)return;
  railSpacerApply(rail);
  /* rect 是 zoom 后视觉像素，scrollTop 是布局像素：补偿量先除 zoom，
     不然每次锚定都多滚约一成，按钮残留 -2~-11px 位移 */
  var _zoom=btn.offsetHeight?btn.getBoundingClientRect().height/btn.offsetHeight:1;
  if(!_zoom||_zoom<0.5||_zoom>2)_zoom=1;
  for(var pass=0;pass<3;pass++){
   var d=btn.getBoundingClientRect().top-anchorTop;
   if(Math.abs(d)<=1)break;
   window._railFixing=Date.now();
   if(d<0){var can=Math.min(rail.scrollTop,-d/_zoom);
    if(can>0)rail.scrollTop-=can}
   else{var max=rail.scrollHeight-rail.clientHeight;
    var can2=Math.min(Math.max(0,max-rail.scrollTop),d/_zoom);
    if(can2>0)rail.scrollTop+=can2}}
  /* 收起自己时栏内容变矮、scrollTop 被钳制，点中按钮会被顶下去：
     栏底临时补等高占位把滚动量找回来，按钮原地不动；
     用户往上滚到占位不再需要时自动撤掉，不留常驻空白 */
  var _d2=btn.getBoundingClientRect().top-anchorTop;
  if(_d2>1&&rail.scrollTop>=rail.scrollHeight-rail.clientHeight-1){
   var _need=Math.ceil(_d2/_zoom);
   var _sp=rail.querySelector(":scope > .rail-collapse-spacer");
   if(!_sp){_sp=document.createElement("div");
    _sp.className="rail-collapse-spacer";
    _sp.style.cssText="flex:none;width:100%;height:0";
    rail.appendChild(_sp)}
   _sp.style.height=((parseFloat(_sp.style.height)||0)+_need)+"px";
   rail.scrollTop+=_need;
   if(!rail._spacerWatch){rail._spacerWatch=1;
    rail.addEventListener("scroll",function(){
     var sp2=rail.querySelector(":scope > .rail-collapse-spacer");
     if(!sp2)return;
     var h2=parseFloat(sp2.style.height)||0;
     if(rail.scrollTop<=rail.scrollHeight-rail.clientHeight-h2+1)sp2.remove();
    },{passive:true})}}
  if(!window._railScroll)window._railScroll={};
  window._railScroll[railSpacerKey(rail)]
   ={key:btn.textContent,top:rail.scrollTop,left:rail.scrollLeft};
  window._railAnchorScrollTop=rail.scrollTop;
 }catch(e){}}
function railAnchorRefix(){
 try{var ra=window._railAnchor;
  if(!ra||ra.view!==view||Date.now()>=ra.until)return;
  var rails=$$(".cat-rail,.fold-rail,.res-menu-tabs,.nop-rail")
   .filter(function(r){return r.getClientRects().length});
  for(var i=0;i<rails.length;i++){
   var btns=Array.prototype.slice.call(rails[i].querySelectorAll("button"));
   var b=null;
   if(ra.idx!=null&&btns[ra.idx]&&railFull(btns[ra.idx].textContent)===ra.key)b=btns[ra.idx];
   if(!b)b=btns.filter(function(x){return x.getClientRects().length
     &&railFull(x.textContent)===ra.key})[0];
   if(b){railSpacerApply(rails[i]);railAnchorFix(rails[i],b,ra.top);return}}
 }catch(e){}}
/* 左栏滚轮（老公2026-12-20实机：自定义左栏滚轮滚不动，只能停在当前显示）：
   原生滚动在实机被 zoom/覆盖层/串滚吃掉，显式用滚轮驱动左栏本身；
   deltaMode 按行/页归一，栏能滚的方向才接管，到顶到底不串滚主区。 */
if(!window._railWheelDelegated){window._railWheelDelegated=1;
 document.addEventListener("wheel",function(e){
  var t=e.target;
  var rail=t&&t.closest?t.closest(".fold-rail,.cat-rail,.res-menu-tabs,.miniapp-rail,.nop-rail,.fast-cats,.mini2-menu"):null;
  if(!rail)return;
  if(t.closest&&t.closest("input,select,textarea"))return;
  var dy=e.deltaY||0;
  if(e.deltaMode===1)dy*=33;else if(e.deltaMode===2)dy*=rail.clientHeight;
  /* 滚动隔离（老公2026-12-20「隔离」）：滚轮在左栏上只动左栏，
     左栏不满栏/到顶到底也不串滚主区，一律拦截 */
  e.preventDefault();e.stopPropagation();
  /* 用户自己滚左栏：锚点作废，不许事后把按钮拽回去 */
  window._railAnchor=null;window._railKeepUntil=0;
  if(!dy)return;
  var max=rail.scrollHeight-rail.clientHeight;
  if(max<=0)return;
  var next=Math.max(0,Math.min(max,rail.scrollTop+dy));
  if(next!==rail.scrollTop)rail.scrollTop=next;
 },{passive:false,capture:true})}
/* 左栏手风琴委托：按钮重渲染后旧监听失效，委托到 document 保展开/收起 */
if(!window._railAccDelegated){window._railAccDelegated=1;
 /* 按下左栏按钮先记滚动位置+保位标记，重渲染后原地不动 */
 document.addEventListener("pointerdown",function(e){
  var b=e.target.closest&&e.target.closest(".cat-rail button,.fold-rail button,.res-menu-tabs button,.nop-rail button");
  if(!b)return;
  var rail=b.closest(".cat-rail,.fold-rail,.res-menu-tabs,.nop-rail");
  if(!rail)return;
  if(!window._railScroll)window._railScroll={};
  window._railScroll[(typeof view!=="undefined"?view:"")+"|"+rail.className]
   ={key:b.textContent,top:rail.scrollTop,left:rail.scrollLeft};
  window._railKeepUntil=Date.now()+3000;
  window._railAnchor={key:railFull(b.textContent),
   idx:Array.prototype.indexOf.call(rail.querySelectorAll("button"),b),
   top:b.getBoundingClientRect().top,
   view:(typeof view!=="undefined"?view:""),until:Date.now()+3000};
 },true);
 document.addEventListener("click",function(e){
  var _btn=e.target.closest&&e.target.closest(".fold-rail button,.cat-rail button,.res-menu-tabs>button,.miniapp-rail button,.nop-rail button");
  if(!_btn)return;
  var rail=_btn.closest(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
  if(!rail)return;
  var rails=$$(".cat-rail,.fold-rail,.res-menu-tabs,.mini2-menu,.nop-rail");
  var idx=Array.prototype.indexOf.call(rails,rail);
  if(!window._railAcc)window._railAcc={};
  var _prefix=(typeof view!=="undefined"?view:"")+"|"+idx+"|";
  /* 找点中按钮所属大分类（子项往前找最近大分类） */
  var _all=Array.prototype.slice.call(rail.querySelectorAll("button")),head=null;
  for(var _i=_all.indexOf(_btn);_i>=0;_i--){
   var _b=_all[_i];
   if(!((_b.classList.contains("cat-sub")&&!_b.classList.contains("rail-merged"))
    ||_b.getAttribute("data-act")==="res-jump")){head=_b;break}}
  if(!head)return;
  var key=_prefix+railFull(head.textContent);
  var _isSub=_btn!==head;
  if(!(key in window._railAcc))window._railAcc[key]=head.classList.contains("on");
  /* 多组同时展开：只切换点中组，别组不动，点中按钮原地不动；
     点大分类可收起自己，点子项所属组保持展开 */
  var _willOpen=_isSub?true:!window._railAcc[key];
  window._railAcc[key]=_willOpen;
  if(!window._railScroll)window._railScroll={};
  window._railScroll[(typeof view!=="undefined"?view:"")+"|"+rail.className]
   ={key:head.textContent,top:rail.scrollTop,left:rail.scrollLeft};
  window._railKeepUntil=Date.now()+3000;
  /* 锚点是点中按钮本身（子项也一样），不是所属大分类 */
  var _anchorTop=(window._railAnchor&&window._railAnchor.key===railFull(_btn.textContent)
    &&Date.now()<window._railAnchor.until)
   ?window._railAnchor.top:_btn.getBoundingClientRect().top;
  window._railAnchor={key:railFull(_btn.textContent),
   idx:_all.indexOf(_btn),top:_anchorTop,
   view:(typeof view!=="undefined"?view:""),until:Date.now()+3000};
  /* 清掉旧占位残留再收起/展开，不留大空档 */
  try{var _spc=railSpacerGet(rail);_spc.shift=0;_spc.before=null;
   railSpacerSet(rail,0,0)}catch(_e){}
  try{nopRailShorten()}catch(_e){}
  /* 重渲染后点中按钮锚定原位（只滚栏补偿；收起钳制见 railAnchorFix） */
  try{railAnchorFix(rail,_btn,_anchorTop)}catch(_e){}
  setTimeout(railAnchorRefix,80);setTimeout(railAnchorRefix,200);setTimeout(railAnchorRefix,250);setTimeout(railAnchorRefix,350);setTimeout(railAnchorRefix,500);setTimeout(railAnchorRefix,400);setTimeout(railAnchorRefix,650);setTimeout(railAnchorRefix,900);setTimeout(railAnchorRefix,1200);
 },true)}

/* ---------- N：单独页收口 ---------- */
function nopTitleOf(el){
 var h=el.querySelector(":scope > h3,:scope > .row > h3,h3,.sec-title b,.sec-title");
 var t=h?railFull(h.textContent).replace(/↑|↓/g,""):"";
 if(t)return t.slice(0,40);
 if(el.classList.contains("hero")||el.classList.contains("recharge-hero"))return "总览";
 if(el.classList.contains("kpi"))return "数据总览";
 if(el.classList.contains("module-grid"))return "客服入口";
 if(el.classList.contains("tool-grid"))return "工具列表";
 if(el.classList.contains("cx-wrap")||el.classList.contains("cx-panel"))return "消息";
 if(el.id==="waitNowBar")return "叫号";
 if(/正在叫号/.test(railFull(el.textContent)))return "叫号";
 if(/^未连接/.test(railFull(el.textContent)))return "消息";
 if(el.id&&!/^[a-zA-Z][\w-]*$/.test(el.id))return el.id;
 var _tx=railFull(el.textContent);
 if(/老板AI管家免费试用/.test(_tx))return "AI管家试用";
 return _tx.slice(0,12)||"页面"}
function nopBlockKey(el,i){
 return el.id||(el.className||"").toString().split(" ")[0]+"|"+nopTitleOf(el)+"|"+i}
var NOP_SKIP_VIEWS={home:1,login:1,join:1,apply:1,fast:1,holds:1,tools:1,miniapp:1,biz:1,remote:1};
function nopSingle(){
 var root=document.getElementById("view");if(!root)return;
 if(NOP_SKIP_VIEWS[view])return;
 /* cols 包装：里面多张 fold 卡只显选中一张，包装跟随显隐（修空页） */
 $$("#view .cols").forEach(function(cols){
  var cards=Array.prototype.filter.call(cols.children,function(c){
   return c.classList&&c.classList.contains("card")});
  if(cards.length<2)return;
  var vis=cards.filter(function(c){return c.style.display!=="none"});
  if(vis.length>1){
   var keep=vis.filter(function(c){return c.classList.contains("fold-card")})[0]||vis[0];
   /* 同页并排卡（boss/报表小卡）不拆：只有 fold 卡才单显 */
   if(cards.every(function(c){return c.classList.contains("fold-card")})){
    cards.forEach(function(c){c.style.display=c===keep?"":"none"})}}});
 var rail=root.querySelector(":scope > .fold-rail,:scope > .cat-rail,"
  +":scope > .res-menu-tabs,.mod-layout > .cat-rail,.miniapp-rail");
 var mainWrap=root.querySelector(":scope > .mod-layout,:scope > .miniapp-layout,"
  +":scope > .biz-layout,:scope > .finance-full");
 /* 收集顶层页面块 */
 var blocks=[];
 Array.prototype.forEach.call(root.children,function(el){
  if(el===rail)return;
  if(el.classList.contains("fold-rail")||el.classList.contains("cat-rail")
   ||el.classList.contains("res-menu-tabs")||el.classList.contains("nop-rail"))return;
  if(el.classList.contains("open-tabs")||el.id==="nopCustomTop")return;
  blocks.push(el)});
 /* 嵌套漏面板先登记（finance-full 内等），再判单块 */
 root.querySelectorAll('[id^="gapPanel-"],[id^="gap2Panel-"],[id^="gap3Panel-"],[id^="opsPanel-"]')
  .forEach(function(el){
   if(blocks.indexOf(el)>=0)return;
   if(el.closest(".mod-main,.fold-card,#customInSystem,[id^='repSec-']"))return;
   root.appendChild(el);blocks.push(el)});
 if(blocks.length<2){
  var cis=document.getElementById("customInSystem");
  if(cis&&view==="system"){
   var sel=(window._foldCatSel||{}).system;
   cis.style.display=sel==="自定义系统"?"":"none"}
  return}
 /* 分组：hero/kpi/工具行/sec-title/tile-bar/tabs/cx-tabs 归「总览」组；
    cx-wrap/cx-panel 与其 tabs 同组；其余每块一页 */
 var groups=[];var byKey={};
 function group(key,title,els){
  if(!byKey[key]){byKey[key]={key:key,title:title,els:[]};groups.push(byKey[key])}
  else if(byKey[key].title==="主页"&&title&&title!=="主页")byKey[key].title=title;
  els.forEach(function(e){byKey[key].els.push(e)});return byKey[key]}
 blocks.forEach(function(el,i){
  var cl=el.classList;
  if(view==="reserve"&&(cl.contains("hero")||cl.contains("res-sec"))){
   group("__main","主页",[el]);return}
  if(view==="boss"&&(cl.contains("hero")||cl.contains("blurred"))){
   group("__main","主页",[el]);return}
  if(view==="delivery"&&cl.contains("hero")){group("__main","主页",[el]);return}
  if(cl.contains("hero")||cl.contains("recharge-hero")||cl.contains("kpi")
   ||cl.contains("sec-title")||cl.contains("tile-bar")
   ||(cl.contains("row")&&el.querySelector("button"))
   ||cl.contains("cx-tabs")||cl.contains("cx-kpis")
   ||cl.contains("rep-hero-compact")){
   if(view==="stock"&&cl.contains("hero")){
    group("__overview","总览",[el]);return}
   if(view==="chat"||view==="security"){
    group("__main",view==="chat"?"消息":"安全防护",[el]);return}
   if(view==="reports"){group("__main","报表",[el]);return}
   if(view==="reserve"&&cl.contains("hero")){
    group("__overview","总览",[el]);return}
   /* 只有标题的 hero/sec-title/标题行不是总览页：并入主页，
      否则点「总览」只剩标题且含左栏的主区被藏（人员/客服/设备空白） */
   var _ovReal=cl.contains("kpi")||cl.contains("cx-kpis")
    ||cl.contains("cx-tabs")||cl.contains("tile-bar")
    ||cl.contains("rep-hero-compact")
    ||!!el.querySelector(".hero-stats,.kpi")
    ||(cl.contains("hero")&&railFull(el.textContent).length>24);
   if(!_ovReal){group("__main","主页",[el]);return}
   group("__overview","总览",[el]);return}
  if(el===mainWrap||cl.contains("mod-layout")||cl.contains("biz-layout")
   ||cl.contains("finance-full")||cl.contains("cx-wrap")
   ||cl.contains("cx-panel")||cl.contains("module-grid")){
   group("__main",nopTitleOf(el)==="页面"?"主页":nopTitleOf(el),[el]);return}
  if(el.id==="customInSystem"){
   group("__custom","自定义系统",[el]);return}
  if(cl.contains("card")&&cl.contains("fold-card")){
   group("__main","主页",[el]);return}
  if(el.id&&el.id.indexOf("repSec-")===0){
   group(view==="reports"?"__main":el.id,"报表",[el]);return}
  if(cl.contains("cols")){
   group("__main","主页",[el]);return}
  if(view==="bills"&&!(el.id&&/^(gap|ops)/.test(el.id))){
   group("__main","账单列表",[el]);return}
  if(view==="chat"&&/^未连接/.test(railFull(el.textContent))){
   group("__main","消息",[el]);return}
  group(nopBlockKey(el,i),nopTitleOf(el),[el])});
 /* 同名组去重合并（客服两个「总览」等）：同标题只留一组 */
 (function(){var seenT={},merged=[];
  groups.forEach(function(g){
   var t=railShort(g.title);
   if(g.key!=="__main"&&seenT[t]){
    seenT[t].els=seenT[t].els.concat(g.els);
    delete byKey[g.key];return}
   if(!seenT[t])seenT[t]=g;merged.push(g)});
  groups=merged})();
 if(groups.length<2)return;
 /* 当前选择：_nopSel[view]；默认 __main（内容页），无 main 则第一组 */
 if(!window._nopSel)window._nopSel={};
 var sel=window._nopSel[view];
 if(!sel||!byKey[sel])sel=byKey.__main?"__main":groups[0].key;
 /* fold/cat 切换后回到 main 页（除非刚点了 nop 子项） */
 if(window._nopKeep!==view){sel=byKey.__main?"__main":groups[0].key;
  window._nopSel[view]=sel}
 var _fcat=(window._foldCatSel||{})[view];
 if(view==="system"&&_fcat==="自定义系统"&&byKey.__custom)sel="__custom";
 else if(_fcat==="报表"){
  var _rep=groups.filter(function(g){return g.key.indexOf("repSec-")===0})[0];
  if(_rep)sel=_rep.key}
 if(sel==="__main"&&byKey.__main
  &&window._nopExplicit!==view+"|__main"){
  var _mainVis=byKey.__main.els.some(function(el){
   if(el.style.display==="none")return false;
   var cards=el.querySelectorAll?el.querySelectorAll(".card"):[];
   if(cards.length)return Array.prototype.some.call(cards,function(c){
    return c.style.display!=="none"&&c.offsetParent!==null});
   return el.offsetParent!==null&&el.getBoundingClientRect().height>0});
  if(!_mainVis){
   var _extra=groups.filter(function(g){return g.key!=="__main"})[0];
   if(_extra)sel=_extra.key}}
 window._nopSel[view]=sel;
 groups.forEach(function(g){
  g.els.forEach(function(el){
   if(g.key===sel){
    if(el.id==="customInSystem"){
     var csel=(window._foldCatSel||{}).system;
     el.style.display=csel==="自定义系统"?"":"none";
     if(csel!=="自定义系统"&&sel==="__custom"){
      /* 点了自定义子项但分类不对：切分类 */
      if(!window._foldCatSel)window._foldCatSel={};
      window._foldCatSel.system="自定义系统";el.style.display=""}
    }else if(el.style.display==="none"&&el.classList.contains("fold-card")){
     /* fold 卡显隐归 fold 机制，不强显 */
    }else if(el.id==="memberRecharge"){
     /* 会员储值卡显隐归会员 fold 逻辑（只跟储值页），不强显置顶 */
    }else if(view==="reserve"&&el.classList.contains("res-sec")
     &&el.id!==(window._resSel==="resFront"?"resMap":(window._resSel||"resMap"))
     ){
     el.style.display="none";/* 页面隔离：预订只显所点子页 */
    }else el.style.removeProperty("display");
   }else if(rail&&el.contains&&el.contains(rail)){
     /* 左栏在主区包装里：切到别的单独页也不能让左栏消失 */
     el.style.removeProperty("display");
     var _mm=el.querySelector(":scope > .mod-main");
     if(_mm)_mm.style.display="none";
    }else el.style.display="none"})});
  if(sel==="__main"&&byKey.__main)byKey.__main.els.forEach(function(el){
   var _mm2=el.querySelector&&el.querySelector(":scope > .mod-main");
   if(_mm2&&_mm2.style.display==="none")_mm2.style.removeProperty("display")});
 /* 左栏登记：有 rail 就把非 main 组补成子项；无 rail 建 nop-rail */
 var extra=groups.filter(function(g){return g.key!=="__main"});
 if(!extra.length)return;
 if(rail){
  /* 总览是页首 hero/KPI，登记到左栏最上面，不能追加到末尾落进最后一类（如异常日志） */
  var _ov=extra.filter(function(g){return g.key==="__overview"});
  var _rest=extra.filter(function(g){return g.key!=="__overview"});
  var _btn=function(g){return '<button class="cat-sub'+(sel===g.key?" on":"")
    +'" data-nop-page="'+esc(g.key)+'"'+railAttrs(g.title)+">"
    +railLabel(g.title)+"</button>"};
  if(_ov.length){
   var tbox=rail.querySelector('[data-nop-box="top"]');
   if(!tbox){tbox=document.createElement("div");
    tbox.className="cat-subs fold-cat-subs";tbox.setAttribute("data-nop-box","top");
    tbox.style.display="flex"}
   var _firstCat=rail.querySelector(".fold-cat-btn,.cat-btn");
   if(_firstCat)rail.insertBefore(tbox,_firstCat);else rail.insertBefore(tbox,rail.firstChild);
   tbox.innerHTML=_ov.map(_btn).join("")}
  if(_rest.length){
   /* 附加组归类：报表组与左栏报表分类重复的不登记；
      能归到已有分类的进该分类子项，不堆在最后一类下面 */
   var _catNames=Array.prototype.map.call(
    rail.querySelectorAll(".fold-cat-btn,.cat-btn"),function(b){
     return b.getAttribute("data-fold-cat")
      ||(b.getAttribute("data-full")||b.textContent||"").replace(/[▾▸]/g,"").trim()});
   var _MOVE={"购物卡·礼品包":"等级权益","购物卡":"等级权益",
    "储值方案推荐":"日常办理","缴款":"资金往来","账龄·负债":"资金往来",
    "财务凭证导出":"资金往来","成本三条线":"成本分析",
    "推广员裂变":"推广触达","暗号口令":"活动管理","营销方案":"活动管理",
    "巡店":"门店管理","督导整改":"门店管理","选址测算":"门店管理",
    "多商户美食城":"门店管理","AI管家试用":"AI管家","开闭店清单":"经营建议"};
   var _left=[];
   _rest.forEach(function(g){
    var _t=railShort(g.title);
    if(g.key.indexOf("repSec-")===0
     &&_catNames.some(function(n){return n.indexOf("报表")>=0}))return;
    if(_catNames.indexOf(_t)>=0)return;
    var _target=_MOVE[g.title]||_MOVE[_t];
    var _tbox=_target?rail.querySelector(
     '[data-fold-subs="'+_target+'"]'):null;
    if(_tbox){
     var _old=_tbox.querySelector('[data-nop-page="'+g.key+'"]');
     if(_old)_old.remove();
     _tbox.insertAdjacentHTML("beforeend",_btn(g));
    }else _left.push(g)});
   var box=rail.querySelector('[data-nop-box="1"]');
   if(_left.length){
    if(!box){box=document.createElement("div");
     box.className="cat-subs fold-cat-subs";box.setAttribute("data-nop-box","1");
     box.style.display="flex";rail.appendChild(box)}
    box.innerHTML=_left.map(_btn).join("");
   }else if(box)box.innerHTML=""}
 }else{
  var nr=document.createElement("div");nr.className="nop-rail cat-rail";
  nr.innerHTML=groups.map(function(g){
   return '<button class="cat-btn'+(sel===g.key?" on":"")
    +'" data-nop-page="'+esc(g.key)+'"'+railAttrs(g.title)+">"
    +railLabel(g.title)+"</button>"}).join("");
  root.insertBefore(nr,root.firstChild);
  root.classList.add("nop-has-rail");
 }
}
/* 自定义系统：回主界面顶部按键（顶部常驻） */
function nopCustomTop(){
 var root=document.getElementById("view");if(!root)return;
 var inCustom=view==="system"&&(window._foldCatSel||{}).system==="自定义系统";
 var old=document.getElementById("nopCustomTop");
 if(!inCustom){if(old)old.remove();return}
 if(old)return;
 var bar=document.createElement("div");bar.id="nopCustomTop";
 bar.className="nop-custom-top";
 bar.innerHTML='<button class="btn pri big" data-nop-act="custom-home-top">'
  +'回主界面顶部</button>';
 var cis=document.getElementById("customInSystem");
 if(cis&&cis.parentNode)cis.parentNode.insertBefore(bar,cis);
 else root.insertBefore(bar,root.firstChild);
}
/* 库存 post：简易隐藏复杂入口、档位按钮、报表白名单、隐藏页守卫 */
function nopStockPost(){
 if(view!=="stock")return;
 var simple=isSimpleStock();
 var root=document.getElementById("view");if(!root)return;
 /* hero 档位按钮常驻（防简易困死） */
 var hero=root.querySelector(".hero");
 if(hero&&!hero.querySelector("[data-nop-act='stock-mode-go']")){
  var b=document.createElement("button");
  b.className="btn big";b.setAttribute("data-nop-act","stock-mode-go");
  b.textContent="库存档位："+stockMode()+"（点此切换）";
  var row=hero.querySelector(".row")||hero;row.appendChild(b)}
 var _main0=root.querySelector(".mod-main");
 if(_main0&&stockTab!=="set"&&stockTab!=="drink-bind"
  &&!_main0.querySelector("[data-nop-act='stock-mode-go']")){
  var _mb=document.createElement("button");
  _mb.className="btn big";_mb.setAttribute("data-nop-act","stock-mode-go");
  _mb.textContent="库存档位："+stockMode()+"（点此切换）";
  _mb.style.margin="0 0 14px";_main0.insertBefore(_mb,_main0.firstChild)}
 if(simple){
  /* hero 藏成本卡按钮与已设成本卡统计 */
  $$("#view .hero button").forEach(function(x){
   if(railFull(x.textContent)==="成本卡")x.style.display="none"});
  $$("#view .hero-stats > div").forEach(function(x){
   if(/已设成本卡|待到货采购/.test(x.textContent))x.style.display="none"});
  /* 设置页复杂卡隐藏（只露自动扣/必需卡） */
  ["stkCostMgmt","stkAcct","stkPeriod"].forEach(function(id){
   var e=document.getElementById(id);if(e)e.style.display="none"});
  $$("#view button").forEach(function(x){
   if(/导出成本卡/.test(x.textContent))x.style.display="none"});
  /* 简易左栏恰五项：双名插入/总览子项不进左栏 */
  $$("#view .cat-rail [data-card-pick],#view .cat-rail [data-nop-box]").forEach(function(x){
   x.style.display="none"});
  /* 报表左栏白名单 */
  $$("#view .cat-rail .cat-sub").forEach(function(x){
   var full=x.getAttribute("data-full")||railFull(x.textContent);
   var v=x.getAttribute("data-v")||"";
   if(v.indexOf("rep:")===0&&STK_REP_SIMPLE.indexOf(v.slice(4))<0)
    x.style.display="none";
   if(v.indexOf("crep:")===0)x.style.display="none"});
  /* 库存查询顶部基础设置兜底 */
  if(stockTab==="list"&&!root.querySelector("[data-nop-act='stock-set-go']")){
   var main=root.querySelector(".mod-main");
   if(main){var bb=document.createElement("button");
    bb.className="btn pri big";bb.setAttribute("data-nop-act","stock-set-go");
    bb.textContent="基础设置（档位/酒水绑定/自动扣）";
    bb.style.margin="0 0 14px";main.insertBefore(bb,main.firstChild)}}
 }
 /* 酒水绑定页渲染（stockTab=drink-bind 时 mod-main 换成绑定页） */
 if(stockTab==="drink-bind")nopDrinkBindRender();
}
function nopDrinkBindRender(){
 var main=document.querySelector("#view .mod-main");if(!main)return;
 if(main.querySelector("#drinkBindCard"))return;
 var showAll=!!window._drinkShowAll;
 var q=(window._drinkQ||"").trim();
 var dishes=drinkBindDishes(showAll).filter(function(d){
  return !q||d.name.indexOf(q)>=0});
 var unbound=drinkUnboundCount();
 var cats=[];drinkBindDishes(showAll).forEach(function(d){
  if(cats.indexOf(d.cat)<0)cats.push(d.cat)});
 var invOpts=function(sel){
  return '<option value="">选库存品项…</option>'
   +S.inventory.filter(function(i){return i.enabled!==false}).map(function(i){
    return '<option value="'+i.id+'"'+(i.id===sel?" selected":"")+">"
     +esc(i.name)+"（剩 "+i.qty+esc(i.unit)+"）</option>"}).join("")};
 var rows=dishes.map(function(d){
  var on=dishSimpleDeductOn(d);
  var inv=d.simpleInvId?invById(d.simpleInvId):null;
  var bad=on&&!inv;
  return '<div class="drink-row'+(bad?" drink-bad":"")+(on?"":" drink-off")
   +'" data-dish="'+d.id+'">'
   +'<input type="checkbox" class="drink-check" data-id="'+d.id
   +'" aria-label="勾选 '+esc(d.name)+'">'
   +'<div class="drink-name"><b>'+esc(d.name)+'</b><span class="muted"> '
   +esc(d.cat)+" · "+money(d.price)+"</span>"
   +(d.weighed?'<span class="muted"> 称重菜按份扣</span>':"")+"</div>"
   +'<label class="switch drink-switch"><input type="checkbox" class="drink-on"'
   +' data-id="'+d.id+'"'+(on?" checked":"")+"> 扣</label>"
   +'<select class="drink-inv" data-id="'+d.id+'" aria-label="绑定品项"'
   +(on?"":" disabled")+">"+invOpts(d.simpleInvId||"")+"</select>"
   +'<label class="drink-qty">每份扣 <input type="number" class="drink-qty-in"'
   +' data-id="'+d.id+'" min="0.01" step="0.5" value="'+(d.simpleQty||1)
   +'"'+(on?"":" disabled")+"> "+esc(inv?inv.unit:"瓶/件")+"</label>"
   +'<span class="badge '+(bad?"b-busy":on?"b-free":"b-off")+'">'
   +(bad?(d.simpleInvId?"品项已删":"未绑定"):on?"已绑定":"不扣")+"</span>"
   +'<span class="muted">剩 '+(inv?inv.qty+esc(inv.unit):"—")+"</span></div>"}).join("");
 main.innerHTML='<div class="card" id="drinkBindCard"><h3>酒水绑定</h3>'
  +(S.stockRules.autoDeduct?""
   :'<p class="drink-warn">总开关已关，现在卖出不扣库存（先绑好再开开关）</p>')
  +'<div class="row" style="flex-wrap:wrap;gap:8px">'
  +'<input id="drink-q" placeholder="搜菜名" value="'+esc(q)+'" style="width:200px">'
  +'<button class="btn" data-nop-act="drink-search">搜索</button>'
  +'<label class="switch"><input type="checkbox" id="drink-showall"'
  +(showAll?" checked":"")+"> 显示全部菜品</label>"
  +'<button class="btn pri" data-nop-act="drink-autobind">批量同名自动绑</button>'
  +'<span class="badge '+(unbound?"b-busy":"b-free")+'">未绑定 '+unbound+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-nop-act="stock-set-go">回基础设置</button>'
  +'<button class="btn pri big" data-nop-act="drink-save">保存绑定</button></div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px">'
  +'<label class="switch"><input type="checkbox" id="drink-checkall"> 全选（当前列表）</label>'
  +'<button class="btn" data-nop-act="drink-batch-on">批量开扣</button>'
  +'<button class="btn" data-nop-act="drink-batch-off">批量关扣</button>'
  +'<button class="btn" data-nop-act="drink-batch-bind">勾选同名绑定</button>'
  +cats.map(function(c){
   return '<button class="btn" data-nop-act="drink-cat-on" data-v="'+esc(c)+'">'
    +esc(c)+"整批开扣</button>"
    +'<button class="btn" data-nop-act="drink-cat-off" data-v="'+esc(c)+'">'
    +esc(c)+"整批关扣</button>"}).join("")
  +"</div>"
  +(rows||'<p class="muted">没有酒水菜品，勾「显示全部菜品」再绑</p>')
  +"</div>";
}
/* 基础设置自动扣卡（注入设置页顶部） */
function nopAutoCardHtml(){
 ensureStockCfg();
 var r=S.stockRules,simple=isSimpleStock(),unbound=drinkUnboundCount();
 var ccSet=S.dishes.filter(function(d){return costCardOf(d).has}).length;
 var filt=window._deductFilter||"全部";
 var recs=S.stockLedger.filter(function(x){
  if(filt==="扣减")return x.type==="售出扣减"&&!/赠送/.test(x.note||"");
  if(filt==="恢复")return x.type==="退菜回库";
  if(filt==="赠送")return x.type==="售出扣减"&&/赠送/.test(x.note||"");
  return x.type==="售出扣减"||x.type==="退菜回库"}).slice(0,50);
 return '<div class="card" id="stkAutoDeduct"><h3>自动扣库存</h3>'
  +'<div class="cols"><div>'
  +'<label class="f"><span>库存档位</span><select id="nop-stock-mode">'
  +["标准库存","简易库存"].map(function(o){
   return "<option"+(stockMode()===o?" selected":"")+">"+o+"</option>"}).join("")
  +"</select></label>"
  +'<p class="muted">简易：整进整出 · 标准：成本卡扣料</p>'
  +'<label class="switch"><input type="checkbox" id="nop-auto"'
  +(r.autoDeduct?" checked":"")+"> 售出自动扣库存（总开关，关了全不扣）</label>"
  +'<div class="row" style="gap:16px;margin:10px 0"><span>扣减时机</span>'
  +'<label class="switch"><input type="radio" name="nop-deduct-at" value="checkout"'
  +(r.deductAt!=="send"?" checked":"")+"> 结账扣</label>"
  +'<label class="switch"><input type="radio" name="nop-deduct-at" value="send"'
  +(r.deductAt==="send"?" checked":"")+"> 送单扣</label></div>"
  +'<label class="switch"><input type="checkbox" id="nop-neg"'
  +(r.allowNegative?" checked":"")+"> 允许负库存</label>"
  +'<label class="switch"><input type="checkbox" id="nop-soldout"'
  +(r.autoSoldout?" checked":"")+"> 断货自动沽清（补货自动恢复）</label>"
  +'<label class="switch"><input type="checkbox" id="nop-voice"'
  +(r.warnVoice?" checked":"")+"> 低库存语音播报</label>"
  +'<div class="row" style="margin-top:14px;flex-wrap:wrap;gap:8px">'
  +'<button class="btn pri big" data-nop-act="auto-save">保存自动扣设置</button>'
  +'<button class="btn big" data-nop-act="drink-go">酒水绑定'
  +(unbound?"（未绑定 "+unbound+"）":"")+"</button>"
  +(simple?"":'<button class="btn big" data-act="stock-tab" data-v="cost">成本卡绑定（已设 '
   +ccSet+"/"+S.dishes.length+"）</button>")
  +"</div></div>"
  +"<div><b>扣减记录</b>"
  +'<div class="row" style="gap:6px;margin:8px 0;flex-wrap:wrap">'
  +["全部","扣减","恢复","赠送"].map(function(f){
   return '<button class="btn'+(filt===f?" pri":"")
    +'" data-nop-act="deduct-filter" data-v="'+f+'">'+f+"</button>"}).join("")
  +"</div>"
  +(recs.length?recs.map(function(x){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b> "
    +x.qty+esc(x.unit||"")+'<div class="muted">'+esc(x.time)+" · "
    +esc(x.type)+" · "+esc(x.note||"")+"</div></div><b>"
    +money(Math.abs(x.amt||0))+"</b></div>"}).join("")
   :'<p class="muted">暂无扣减记录</p>')
  +"</div></div></div>"}
function nopPost(){
 try{returnedRestoreScan()}catch(e){}
 try{nopStockPost()}catch(e){console.error(e)}
 try{if(view==="biz"){
  var _sh=document.getElementById("gapPanel-share");
  if(_sh)_sh.style.display="none";
  var _sb=document.getElementById("nopBizShareBtn");
  if(_sb)_sb.remove();
 }}catch(e){}
 try{nopSingle()}catch(e){console.error(e)}
 try{var _vr=document.getElementById("view");
  if(_vr&&!_vr.querySelector(":scope > .nop-rail"))
   _vr.classList.remove("nop-has-rail")}catch(e){}
 try{nopRailShorten()}catch(e){console.error(e)}
 try{nopCustomTop()}catch(e){console.error(e)}
 /* 设置页注入自动扣卡（单页：它就是基础设置第一页内容顶部） */
 try{
  if(view==="stock"&&stockTab==="set"){
   var main=document.querySelector("#view .mod-main");
   if(main&&!document.getElementById("stkAutoDeduct")){
    var d=document.createElement("div");d.innerHTML=nopAutoCardHtml();
    main.insertBefore(d.firstChild,main.firstChild);
    /* 双名子项补「自动扣库存」由既有机制下次渲染处理；此处确保可见 */
   }
   var ac=document.getElementById("stkAutoDeduct");
   if(ac)ac.style.display="";
  }}catch(e){console.error(e)}
 /* 左栏锚点：刚点中的按钮拉回点击时屏幕位置，重渲染/收起组都不窜 */
 try{railAnchorRefix()}catch(e){}
}
/* 点击处理（捕获阶段处理 nop 动作；其余点击后收口） */
document.addEventListener("click",function(e){
 var pg=e.target.closest&&e.target.closest("[data-nop-page]");
 if(pg){
  if(!window._nopSel)window._nopSel={};
  window._nopSel[view]=pg.getAttribute("data-nop-page");
  window._nopKeep=view;
  window._nopExplicit=view+"|"+pg.getAttribute("data-nop-page");
  setTimeout(nopPost,0);return}
 var el=e.target.closest&&e.target.closest("[data-nop-act]");
 if(el){
  var act=el.getAttribute("data-nop-act"),v=el.getAttribute("data-v")||"";
  if(act==="custom-home-top"){
   view="home";render();
   setTimeout(function(){var ve=viewEl();if(ve)ve.scrollTop=0;
    window.scrollTo(0,0)},30);return}
  if(act==="stock-mode-go"||act==="stock-set-go"){
   stockTab="set";render();
   setTimeout(function(){var ac=document.getElementById("stkAutoDeduct");
    if(ac)ac.scrollIntoView({block:"start"})},60);return}
  if(act==="drink-go"){stockTab="drink-bind";render();return}
  if(act==="deduct-filter"){window._deductFilter=v;render();return}
  if(act==="auto-save"){
   ensureStockCfg();gapEnsure();
   var newMode=($("#nop-stock-mode")||{}).value||stockMode();
   var oldMode=stockMode();
   if(newMode!==oldMode){
    var unbound=drinkUnboundCount();
    var ccSet=S.dishes.filter(function(d){return costCardOf(d).has}).length;
    var openTables=(S.tables||[]).filter(function(t){
     return t.order&&t.order.length}).length;
    var msg="切换库存档位："+oldMode+" → "+newMode+"\n"
     +"品项 "+S.inventory.length+" 种、库存总值 "
     +money(S.inventory.reduce(function(n,i){return n+i.qty*(i.cost||0)},0))
     +"（切换不变）\n酒水未绑定 "+unbound+" 道、已设成本卡 "+ccSet+" 道\n"
     +"未结账桌台 "+openTables+" 桌（按结账/送单那一刻档位扣，已扣行不重扣）\n"
     +(newMode==="简易库存"&&unbound?"未绑定酒水卖出不扣，先去酒水绑定绑好。\n":"")
     +"建议日结后切换。确认切换？";
    if(!confirm(msg))return;
    S.gap.stockMode=newMode;
    if(!Array.isArray(S.stockModeLog))S.stockModeLog=[];
    S.stockModeLog.unshift({time:today()+" "+nowT(),from:oldMode,to:newMode,
     by:loginPersonName()||""});
    log("库存档位切换",oldMode+" → "+newMode);
    if(newMode==="简易库存"
     &&["buy","transfer","count","list","set","drink-bind","report"].indexOf(stockTab)<0
     &&String(stockTab).indexOf("rep:")!==0)stockTab="list";
   }
   var at=(document.querySelector("input[name='nop-deduct-at']:checked")||{}).value||"checkout";
   if(at==="send"&&S.stockRules.deductAt!=="send"){
    /* 现有已送单行打已处理标记，防切换瞬间全扣一遍 */
    (S.tables||[]).forEach(function(t){(t.order||[]).forEach(function(it){
     if(it.status==="sent"&&!it._stkMoves)it._stkMoves=[]})});
    (S.holds||[]).forEach(function(h){(h.items||[]).forEach(function(it){
     if(it.status==="sent"&&!it._stkMoves)it._stkMoves=[]})})}
   S.stockRules.autoDeduct=$("#nop-auto").checked;
   S.stockRules.deductAt=at;
   S.stockRules.allowNegative=$("#nop-neg").checked;
   S.stockRules.autoSoldout=$("#nop-soldout").checked;
   S.stockRules.warnVoice=$("#nop-voice").checked;
   save();render();
   toast("自动扣库存已保存："+stockMode()+" · "
    +(at==="send"?"送单扣":"结账扣"));return}
  if(act.indexOf("drink-")===0){
   var checkedIds=$$(".drink-check").filter(function(x){return x.checked})
    .map(function(x){return x.getAttribute("data-id")});
   var applyRows=function(ids,fn){
    ids.forEach(function(id){
     var row=document.querySelector('.drink-row[data-dish="'+id+'"]');
     if(row)fn(row,id)})};
   if(act==="drink-search"){
    window._drinkQ=($("#drink-q")||{}).value||"";render();return}
   if(act==="drink-batch-on"||act==="drink-batch-off"){
    if(!checkedIds.length){toast("先勾选菜品");return}
    applyRows(checkedIds,function(row){
     row.querySelector(".drink-on").checked=act==="drink-batch-on"});
    toast("已"+(act==="drink-batch-on"?"开扣":"关扣")+" "+checkedIds.length
     +" 道，点保存绑定落盘");return}
   if(act==="drink-cat-on"||act==="drink-cat-off"){
    var list=drinkBindDishes(true).filter(function(d){return d.cat===v});
    if(!confirm(v+"类共 "+list.length+" 道，全部设为"
     +(act==="drink-cat-on"?"扣":"不扣")+"？"))return;
    list.forEach(function(d){d.simpleDeduct=act==="drink-cat-on"});
    save();render();
    toast(v+"整批"+(act==="drink-cat-on"?"开扣":"关扣")+" "+list.length+" 道");
    return}
   if(act==="drink-autobind"||act==="drink-batch-bind"){
    /* 先把页面当前开关/绑定读回暂存，再同名绑 */
    nopDrinkReadPage();
    var scope=act==="drink-batch-bind"
     ?drinkBindDishes(true).filter(function(d){
       return checkedIds.indexOf(d.id)>=0})
     :drinkBindDishes(!!window._drinkShowAll);
    var bound=0,left=0;
    scope.forEach(function(d){
     if(!dishSimpleDeductOn(d))return;
     if(d.simpleInvId&&invById(d.simpleInvId))return;
     var same=S.inventory.filter(function(i){
      return i.name===d.name||(d.barcode&&i.barcode&&i.barcode===d.barcode)});
     if(same.length===1){d.simpleInvId=same[0].id;
      if(!d.simpleQty)d.simpleQty=1;bound++}
     else left++});
    save();render();
    toast("自动绑上 "+bound+" 个，还剩 "+left+" 个未绑定");return}
   if(act==="drink-save"){
    nopDrinkReadPage();save();render();
    toast("酒水绑定已保存，未绑定 "+drinkUnboundCount()+" 道");return}
  }
 }
 /* fold/cat/页签点击后回到 main 单页并收口 */
 if(e.target.closest&&e.target.closest(
  "[data-fold-cat],[data-fold-rail],[data-act='cat-toggle'],.cat-sub,.cat-btn,[data-act='stock-tab'],[data-act='res-group'],[data-act='res-jump'],[data-mini-cat]")){
  window._nopKeep=null;
  if(window._nopSel)window._nopSel[view]="__main";
  setTimeout(nopPost,30);setTimeout(nopPost,350)}
},true);
document.addEventListener("change",function(e){
 if(e.target.id==="drink-showall"){
  window._drinkShowAll=e.target.checked;nopDrinkReadPage();render()}
 if(e.target.id==="drink-checkall"){
  $$(".drink-check").forEach(function(x){x.checked=e.target.checked})}
 if(e.target.classList&&e.target.classList.contains("drink-on")){
  var row=e.target.closest(".drink-row");
  if(row){var on=e.target.checked;
   row.classList.toggle("drink-off",!on);
   row.querySelector(".drink-inv").disabled=!on;
   row.querySelector(".drink-qty-in").disabled=!on}}
},true);
function nopDrinkReadPage(){
 $$(".drink-row").forEach(function(row){
  var d=dishById(row.getAttribute("data-dish"));if(!d)return;
  d.simpleDeduct=row.querySelector(".drink-on").checked;
  d.simpleInvId=row.querySelector(".drink-inv").value||"";
  d.simpleQty=Math.max(0.01,parseFloat(row.querySelector(".drink-qty-in").value)||1)})}
/* render 包装：送单扣扫描在渲染前，收口在渲染后 */
var _nopRender=render;
render=function(){
 try{sendDeductScan()}catch(e){}
 /* 简易隐藏页守卫 */
 try{
  if(view==="stock"&&isSimpleStock()
   &&["buy","transfer","count","list","set","drink-bind","report"].indexOf(stockTab)<0
   &&String(stockTab).indexOf("rep:")!==0)stockTab="list";
  if(view==="stock"&&stockTab==="inv-auto-out")stockTab="set";
 }catch(e){}
 _nopRender();
 nopPost();
};

