function __fsc100743(__fsL100715){
__fsL100715.bkWeighDo=function bkWeighDo(){
 var d=dishById(__fsL100715._bkWeigh.id);if(!d)return;
 bkWeighCalc();
 var jin=__fsL100715.bkR2(__fsL100715._bkWeigh.jin);
 if(jin<=0){toast("填称重重量");return}
 if(__fsL100715.bkExpiredOnly(d)){toast(d.name+" 批次已过期，不能售卖，先下架");return}
 addToOrder(S.fastCart,d,1,"手动称重 "+jin+"斤",jin,null,
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
 save();closeModal();render();
 toast(d.name+" "+jin+"斤 "+money(__fsL100715.bkR2(d.price*jin))+" 已加入收银")};
__fsL100715.bkPluAdd=function bkPluAdd(raw){return __fsd100720(__fsL100715,this,arguments,raw)};
__fsL100715.bkDrinkOpen=function bkDrinkOpen(d){
 __fsL100715._bkDrink={id:d.id,temp:"热",sweet:"标准糖",size:"中杯"};
 __fsL100715.bkDrinkRender()};
__fsL100715.bkDrinkPrice=function bkDrinkPrice(){
 var d=dishById(__fsL100715._bkDrink.id);if(!d)return 0;
 return __fsL100715.bkR2(d.price+(__fsL100715._bkDrink.size==="大杯"?3:0))};
__fsL100715.bkDrinkRender=function bkDrinkRender(){
 var d=dishById(__fsL100715._bkDrink.id);if(!d)return;
 function chips(group,opts,cur){
  return '<div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">'
   +'<b style="min-width:44px">'+group+'</b>'
   +opts.map(function(o){
     return '<button class="btn big'+(cur===o?" pri":"")
      +'" data-bk-act="drink-opt" data-g="'+group+'" data-v="'+o+'">'+o+'</button>'}).join("")
   +'</div>'}
 showModal("<h2>现做饮品 · "+esc(d.name)+"</h2>"
  +chips("温度",["热","温热","正常冰","少冰","去冰"],__fsL100715._bkDrink.temp)
  +chips("甜度",["标准糖","少糖","无糖","多糖"],__fsL100715._bkDrink.sweet)
  +chips("杯型",["中杯","大杯"],__fsL100715._bkDrink.size)
  +'<p style="font-size:19px">应收 <b class="money">'+money(__fsL100715.bkDrinkPrice())+'</b>'
  +(__fsL100715._bkDrink.size==="大杯"?' <span class="muted">（大杯 +3）</span>':"")+'</p>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bk-act="drink-do">加入收银</button></div>',true)};
__fsL100715.bkDrinkDo=function bkDrinkDo(){
 var d=dishById(__fsL100715._bkDrink.id);if(!d)return;
 addToOrder(S.fastCart,d,1,
  "现做 "+__fsL100715._bkDrink.temp+" "+__fsL100715._bkDrink.sweet+" "+__fsL100715._bkDrink.size,0,
  {label:__fsL100715._bkDrink.size,price:__fsL100715.bkDrinkPrice(),exactPrice:true},
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
 save();closeModal();render();
 toast(d.name+"（"+__fsL100715._bkDrink.temp+"·"+__fsL100715._bkDrink.sweet+"·"+__fsL100715._bkDrink.size+"）已加入")};
__fsL100715.bkPairHtml=function bkPairHtml(){
 var items=__fsL100715.bkItems(S.fastCart||[]);
 if(!items.length)return"";
 var hasDrink=items.some(__fsL100715.bkIsDrinkLine);
 var hasBakery=items.some(function(i){return !__fsL100715.bkIsDrinkLine(i)});
 if(!hasBakery)return"";
 if(hasDrink)return '<div class="bk-pair"><b>饮品搭配</b> '
  +'<span class="badge b-free">已搭配现做饮品</span></div>';
 var drinks=S.dishes.filter(function(d){
  return __fsL100715.bkIsDrinkDish(d)&&!d.soldout}).slice(0,4);
 if(!drinks.length)return"";
 return '<div class="bk-pair"><div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">'
  +'<b>搭配现做饮品</b>'
  +drinks.map(function(d){
    return '<button class="btn" data-bk-act="pair-add" data-id="'+d.id+'">'
     +esc(d.name)+" "+money(d.price)+'</button>'}).join("")
  +'</div></div>'};
}
function __fsc100744(__fsL100715){
__fsL100715.bkCakePrice=function bkCakePrice(cakeName,size){
 var c=__fsL100715.bkData().cakes.filter(function(x){return x.name===cakeName})[0];
 if(!c)return 128;
 var m=String(c.sizes||"").match(new RegExp(String(size).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[^0-9]*(\\d+(?:\\.\\d+)?)"));
 return m?parseFloat(m[1]):(c.price||128)};
__fsL100715.bkCakeOpen=function bkCakeOpen(){
 var b=__fsL100715.bkData(),c=__fsL100715.bkCfg();
 var first=b.cakes[0]||{name:"鲜奶油蛋糕",price:128};
 var amt=__fsL100715.bkCakePrice(first.name,"8寸");
 var dep=__fsL100715.bkR2(amt*c.depositPct/100);
 var today=(typeof localToday==="function"?localToday():today());
 showModal("<h2>生日蛋糕预订</h2>"
  +'<div class="cols">'
  +'<label class="f"><span>客户姓名</span><input id="bkc-customer" placeholder="客户姓名"></label>'
  +'<label class="f"><span>客户电话</span><input id="bkc-phone" type="tel" placeholder="手机号"></label>'
  +'<label class="f"><span>蛋糕</span><select id="bkc-cake" onchange="bkCakeCalc(true)">'
  +b.cakes.map(function(x){return '<option value="'+esc(x.name)+'">'
    +esc(x.name)+" · "+esc(x.sizes)+'</option>'}).join("")+'</select></label>'
  +'<label class="f"><span>规格尺寸</span><select id="bkc-size" onchange="bkCakeCalc(true)">'
  +["6寸","8寸","10寸","12寸","双层"].map(function(x){
    return "<option"+(x==="8寸"?" selected":"")+">"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>夹心</span><select id="bkc-filling">'
  +["芒果夹心","草莓夹心","芋泥夹心","巧克力夹心","奥利奥夹心","无夹心"].map(function(x){
    return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>口味</span><select id="bkc-flavor">'
  +["原味奶油","芒果","草莓","巧克力","抹茶","榴莲","低糖"].map(function(x){
    return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>祝福语（生日牌）</span><input id="bkc-blessing" placeholder="如 生日快乐"></label>'
  +'<label class="f"><span>蜡烛</span><select id="bkc-candle">'
  +["数字蜡烛","普通蜡烛 5 支","普通蜡烛 10 支","不要蜡烛"].map(function(x){
    return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>取货日期</span><input id="bkc-date" type="date" value="'+today+'"></label>'
  +'<label class="f"><span>取货时间</span><input id="bkc-time" type="time" value="17:00"></label>'
  +'<label class="f"><span>金额（元）</span><input id="bkc-amount" type="number" min="0" value="'+amt+'" oninput="bkCakeCalc()"></label>'
  +'<label class="f"><span>定金（元）</span><input id="bkc-deposit" type="number" min="0" value="'+dep+'" oninput="bkCakeCalc()"></label>'
  +'<label class="f"><span>糖包（包）</span><input id="bkc-sugar" type="number" min="0" value="'+(b.accessories.sugar||1)+'"></label>'
  +'<label class="f"><span>冰袋（个）</span><input id="bkc-ice" type="number" min="0" value="'+(b.accessories.ice||2)+'"></label>'
  +'<label class="f"><span>备注</span><input id="bkc-note" placeholder="少糖 / 写字 / 配送"></label>'
  +'</div>'
  +'<div class="row" style="align-items:center;margin-top:10px;flex-wrap:wrap;gap:10px">'
  +'<span style="font-size:19px">尾款 <b class="money" id="bkc-tail">'+money(__fsL100715.bkR2(amt-dep))+'</b></span>'
  +'<label class="row" style="gap:6px"><input id="bkc-dep-cart" type="checkbox" checked>定金入收银一起结账</label>'
  +'<span class="badge b-busy">KDS 未接通 · 烘焙间看预订列表</span></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bk-act="cake-save">保存预订</button></div>',true)};
__fsL100715.bkCakeSave=function bkCakeSave(){return __fsd100723(__fsL100715,this,arguments)};
__fsL100715.bkResTail=function bkResTail(r){return __fsL100715.bkR2(Math.max(0,(r.amount||0)-(r.deposit||0)))};
}
function __fsc100745(__fsL100715){
__fsL100715.bkResRowHtml=function bkResRowHtml(r){
 var tail=__fsL100715.bkResTail(r);
 return '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line);align-items:center">'
  +'<span class="grow"><b>'+esc(r.cake)+" "+esc(r.size)+" · "+esc(r.flavor||"")+'</b> '
  +'<span class="badge '+(r.status==="已取货"?"b-free":r.status==="已取消"?"b-off":"b-busy")+'">'
  +esc(r.status)+'</span><br><span class="muted">'
  +esc(r.customer)+" "+esc(maskPhone(r.phone||""))+" · 取货 "+esc(r.pickupDate)+" "+esc(r.pickupTime)
  +" · "+money(r.amount)
  +(r.filling?" · "+esc(r.filling):"")
  +((r.blessing||r.plaque)?" · 祝福语「"+esc(r.blessing||r.plaque)+"」":"")
  +(r.candle?" · 蜡烛 "+esc(r.candle):"")
  +" · 定金 "+money(r.deposit||0)+(r.depositPaid?"（已收）":r.depositInCart?"（在收银）":"")
  +" · 尾款 "+money(tail)+(r.tailPaid?"（已收）":r.tailInCart?"（已入收银）":"")
  +(r.note?" · "+esc(r.note):"")+'</span></span>'
  +(r.status!=="已取货"&&r.status!=="已取消"&&tail>0&&!r.tailInCart&&!r.tailPaid
    ?'<button class="btn pri" data-bk-act="res-tail" data-id="'+r.id+'">尾款入收银</button>':"")
  +(r.status!=="已取货"&&r.status!=="已取消"
    ?'<button class="btn" data-bk-act="res-next" data-id="'+r.id+'">'
     +(r.status==="待制作"?"开始制作":r.status==="制作中"?"制作完成":"确认取货")
     +'</button><button class="mini red" data-bk-act="res-cancel" data-id="'+r.id+'">取消</button>':"")
  +'</div>'};
__fsL100715.bkBookingsOpen=function bkBookingsOpen(){
 var list=__fsL100715.bkData().reservations.slice().sort(function(a,c){
  return (a.pickupDate+a.pickupTime)<(c.pickupDate+c.pickupTime)?-1:1});
 showModal("<h2>蛋糕预订 · 取货</h2>"
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<span class="badge b-res">待制作/待取货 '+__fsL100715.bkPending().length+' 单</span>'
  +'<span class="badge b-busy">KDS 未接通 · 烘焙间看此列表</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri" data-bk-act="cake-open">新建生日蛋糕预订</button></div>'
  +(list.length?list.map(__fsL100715.bkResRowHtml).join("")
    :'<p class="muted">暂无蛋糕预订</p>')
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)};
}
function __fsc100746(__fsL100715){
__fsL100715.bkResTailAdd=function bkResTailAdd(r){
 var tail=__fsL100715.bkResTail(r);
 if(tail<=0){toast("这单已付清");return}
 if(r.tailInCart){toast("尾款已在收银里");return}
 S.fastCart.push({key:uid("i"),dishId:"",name:r.cake+" "+r.size+"尾款",
  price:tail,qty:1,bkKind:"tail",bkResId:r.id,
  note:"烘焙预订 "+r.customer+" 取货 "+r.pickupDate+" "+r.pickupTime
   +" · 定金已收 "+money(r.deposit||0)
   +(r.filling?" · "+r.filling:"")
   +((r.blessing||r.plaque)?" · 祝福语「"+(r.blessing||r.plaque)+"」":""),
  status:"new"});
 r.tailInCart=true;
 if(typeof log==="function")log("烘焙尾款入收银",r.customer+" "+r.cake+" "+money(tail));
 save();closeModal();view="fast";curTable=null;render();
 toast(r.cake+"尾款 "+money(tail)+" 已入收银，结账收款")};
__fsL100715.bkFmtDt=function bkFmtDt(d){return d.getFullYear()+"-"
 +String(d.getMonth()+1).padStart(2,"0")+"-"
 +String(d.getDate()).padStart(2,"0")+" "
 +String(d.getHours()).padStart(2,"0")+":"
 +String(d.getMinutes()).padStart(2,"0")};
__fsL100715.bkBatchRowHtml=function bkBatchRowHtml(x){
 var st=__fsL100715.bkBatchState(x),c=__fsL100715.bkCfg();
 var base=x.price||0;
 var discPrice=st.key==="near"?__fsL100715.bkR2(base*c.nearDisc/10):base;
 return '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line);align-items:center">'
  +'<span class="grow"><b>'+esc(x.item)+" × "+x.qty+'</b> '
  +'<span class="badge '+st.cls+'">'+st.label+'</span>'
  +(st.key==="near"?'<span class="badge b-res">临期 '+c.nearDisc+' 折</span>':"")
  +'<br><span class="muted">出炉 '+esc(x.bakedAt)+" · 到期 "+esc(x.expireAt)
  +" · 保质期 "+x.shelfDays+" 天"
  +(base?" · 原价 "+money(base)+(st.key==="near"?" → "+money(discPrice):""):"")
  +'</span></span>'
  +(st.key==="expired"
    ?'<span class="badge b-off">已过期 · 不能售卖</span>'
     +'<button class="mini red" data-bk-act="batch-del" data-id="'+x.id+'">下架</button>'
    :st.key==="soldout"?""
    :'<button class="btn pri" data-bk-act="batch-add" data-id="'+x.id+'">'
     +(st.key==="near"?"临期折扣加入":"加入收银")+'</button>'
     +'<button class="btn" data-bk-act="batch-sold" data-id="'+x.id+'">已售完</button>'
     +'<button class="mini red" data-bk-act="batch-del" data-id="'+x.id+'">下架</button>')
  +'</div>'};
__fsL100715.bkBatchOpen=function bkBatchOpen(){
 var b=__fsL100715.bkData();
 var dishes=S.dishes.filter(function(d){return __fsL100715.BK_CATS.indexOf(d.cat)>=0&&!d.weighed});
 var list=b.batches.slice().sort(function(a,c){
  return String(a.expireAt)<String(c.expireAt)?-1:1});
 showModal("<h2>出炉批次 · 临期折扣</h2>"
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<span class="badge b-res">当日出炉 '+b.batches.filter(function(x){
     return __fsL100715.bkBatchState(x).key==="today"}).length+' 批</span>'
  +'<span class="badge b-busy">临期 '+__fsL100715.bkNearBatches().length+' 批 · '+__fsL100715.bkCfg().nearDisc+' 折</span>'
  +'<span class="badge b-busy">价签打印机未接通 · 折扣在收银单生效</span></div>'
  +'<div class="cols" style="margin-top:12px">'
  +'<label class="f"><span>产品</span><select id="bkb-item">'
  +(dishes.length?dishes.map(function(d){
     return '<option value="'+esc(d.name)+'" data-price="'+d.price+'">'
      +esc(d.name)+" · "+money(d.price)+'</option>'}).join("")
    :'<option value="现烤吐司" data-price="28">现烤吐司 · 28</option>')
  +'</select></label>'
  +'<label class="f"><span>数量</span><input id="bkb-qty" type="number" min="1" value="20"></label>'
  +'<label class="f"><span>单价（元）</span><input id="bkb-price" type="number" min="0" step="0.1" value="'
  +(dishes[0]?dishes[0].price:28)+'"></label>'
  +'<label class="f"><span>保质期（小时）</span><input id="bkb-hours" type="number" min="1" step="1" value="48"></label>'
  +'</div><div class="row"><button class="btn pri big" data-bk-act="batch-register">现烤出炉登记</button>'
  +'<span class="muted">出炉时间按现在记，到期前 '+__fsL100715.bkCfg().nearHours+' 小时自动临期 '+__fsL100715.bkCfg().nearDisc+' 折。</span></div>'
  +(list.length?'<div style="margin-top:10px">'+list.map(__fsL100715.bkBatchRowHtml).join("")+'</div>'
    :'<p class="muted">暂无出炉批次，烤好一炉点上面登记。</p>')
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)};
}
function __fsc100747(__fsL100715){
__fsL100715.bkBatchRegister=function bkBatchRegister(){
 var sel=document.getElementById("bkb-item");
 var name=sel?sel.value:"";
 if(!name){toast("选出炉产品");return}
 var qty=Math.max(1,parseInt((document.getElementById("bkb-qty")||{}).value,10)||1);
 var price=Math.max(0,parseFloat((document.getElementById("bkb-price")||{}).value)||0);
 var hours=Math.max(1,parseFloat((document.getElementById("bkb-hours")||{}).value)||48);
 var now=new Date(),exp=new Date(now.getTime()+hours*3600000);
 __fsL100715.bkData().batches.unshift({id:uid("bkb"),item:name,qty:qty,price:price,
  bakedAt:__fsL100715.bkFmtDt(now),expireAt:__fsL100715.bkFmtDt(exp),
  shelfDays:Math.round(hours/24*10)/10,status:"在售"});
 if(typeof log==="function")log("现烤出炉",name+" ×"+qty+" 保质期 "+hours+" 小时");
 save();__fsL100715.bkBatchOpen();render();
 toast(name+" 已出炉登记（当日出炉）")};
}
function __fsc100748(__fsL100715){
__fsL100715.bkBatchAdd=function bkBatchAdd(id){
 var x=__fsL100715.bkData().batches.filter(function(b){return b.id===id})[0];
 if(!x)return;
 var st=__fsL100715.bkBatchState(x);
 if(st.key==="expired"){toast(x.item+" 已过期，不能售卖，先下架");return}
 if(st.key==="soldout"||(x.qty||0)<=0){toast(x.item+" 这批已售完");return}
 var d=S.dishes.filter(function(dd){return dd.name===x.item})[0];
 var base=x.price||(d?d.price:0);
 if(base<=0){toast("这批没填单价，先在批次登记填价");return}
 var c=__fsL100715.bkCfg();
 var isNear=st.key==="near";
 var price=isNear?__fsL100715.bkR2(base*c.nearDisc/10):base;
 S.fastCart.push({key:uid("i"),dishId:d?d.id:"",name:x.item,
  price:price,origPrice:base,itemDisc:isNear?c.nearDisc:undefined,
  qty:1,bkBatchId:x.id,
  note:(st.key==="today"?"当日出炉批次":isNear?"临期批次 "+c.nearDisc+"折":"出炉批次")
   +" · 出炉 "+x.bakedAt,status:"new"});
 x.qty=Math.max(0,(x.qty||0)-1);
 if(x.qty<=0)x.status="已售完";
 save();closeModal();view="fast";render();
 toast(x.item+(isNear?" 临期 "+c.nearDisc+" 折 "+money(price):" "+money(price))+" 已加入收银")};
}
function __fsc100749(__fsL100715){
__fsL100715.bkSyncCartFlags=function bkSyncCartFlags(){
 /* 清空收银单后，定金/尾款“在收银”标记自动释放，可重新入单 */
 var cart=S.fastCart||[];
 __fsL100715.bkData().reservations.forEach(function(r){
  if(r.depositInCart&&!cart.some(function(i){return i.bkResId===r.id&&i.bkKind==="deposit"}))
   r.depositInCart=false;
  if(r.tailInCart&&!cart.some(function(i){
    return (i.bkResId===r.id&&i.bkKind==="tail")||/尾款/.test(i.name)}))
   r.tailInCart=false})};
__fsL100715.bkDecorate=function bkDecorate(){return __fsd100727(__fsL100715,this,arguments)};
}
function __fsc100750(__fsL100715){
__fsL100715.bkBakeryDecorate=function bkBakeryDecorate(){
 var viewEl=document.getElementById("view");
 if(!viewEl||viewEl.querySelector(".bk-panel"))return;
 var b=__fsL100715.bkData();
 var todayRes=b.reservations.filter(function(r){
  return r.pickupDate===(typeof localToday==="function"?localToday():today())
   &&r.status!=="已取消"});
 var panel=document.createElement("div");
 panel.className="card bk-panel";
 panel.style.border="2px solid var(--primary)";
 panel.innerHTML='<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">'
  +'<b style="font-size:19px">烘焙预订取货 · 出炉批次</b>'
  +'<span class="badge b-res">今日取货 '+todayRes.length+' 单</span>'
  +'<span class="badge b-busy">待制作/待取货 '+__fsL100715.bkPending().length+' 单</span>'
  +'<span class="badge b-busy">临期批次 '+__fsL100715.bkNearBatches().length+' 批 · '+__fsL100715.bkCfg().nearDisc+' 折</span>'
  +'<span class="badge b-busy">KDS 未接通</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-bk-act="cake-open">新建生日蛋糕预订</button>'
  +'<button class="btn big" data-bk-act="batch-open">出炉批次 · 临期折扣</button>'
  +'<button class="btn big" data-act="go" data-v="fast">去烘焙收银</button></div>'
  +(__fsL100715.bkPending().length?__fsL100715.bkPending().slice(0,5).map(__fsL100715.bkResRowHtml).join("")
    :'<p class="muted">暂无待制作/待取货预订</p>');
 var title=viewEl.querySelector(".sec-title");
 if(title&&title.nextSibling)viewEl.insertBefore(panel,title.nextSibling);
 else viewEl.insertBefore(panel,viewEl.firstChild)};
__fsL100715.bkFindBills=function bkFindBills(q){return __fsd100731(__fsL100715,this,arguments,q)};
__fsL100715.bkBillRowsHtml=function bkBillRowsHtml(bills){
 if(!bills.length)return '<div class="muted">没找到账单，核对单号再查</div>';
 return bills.map(function(b){
  return '<div class="card" style="margin-top:10px"><div class="row" style="align-items:center">'
   +'<b>'+esc(b.id)+'</b><span class="muted">'+esc(b.time||"")+' · '
   +esc(b.method||"")+(b.memberName?" · "+esc(b.memberName):"")+'</span>'
   +'<span class="grow"></span><b class="money">'+money(b.paid)+'</b>'
   +(b.voided?'<span class="badge" style="background:#fee4e2;color:#b42318">已退单</span>':"")
   +'</div>'
   +(b.items||[]).map(function(i,idx){
     var dis=i.status==="returned"||isGiftItem(i)||b.voided;
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);align-items:center">'
      +'<span class="grow">'+esc(i.name)
      +(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
      +(i.status==="returned"?' <span class="muted">已退</span>':"")
      +'</span><span>x'+i.qty+'</span>'
      +'<span class="money" style="width:80px;text-align:right">'+money(i.price*i.qty)+'</span>'
      +(dis?"":'<button class="btn" data-bk-act="return-pick" data-id="'+b.id
        +'" data-idx="'+idx+'">退这件</button>')
      +'</div>'}).join("")
   +(b.voided?"":'<div class="row" style="margin-top:10px"><button class="btn danger big grow"'
     +' data-bk-act="return-all" data-id="'+b.id+'">整单退单</button></div>')
   +'</div>'}).join("")};
__fsL100715.bkReturnOpen=function bkReturnOpen(){
 showModal("<h2>退单 · 输单号</h2>"
  +'<div class="row"><input id="bk-ret-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-bk-act="return-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>退单原因</span>'
  +'<select id="bk-ret-reason">'
  +["客人取消","买错","质量","过期","蛋糕预订取消","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="bkRetRes" style="margin-top:6px">'
  +__fsL100715.bkBillRowsHtml(__fsL100715.bkFindBills(""))+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("bk-ret-q");if(inp)inp.focus()};
__fsL100715.bkSummary=function bkSummary(){return __fsd100734(__fsL100715,this,arguments)};
__fsL100715.bkSummaryHtml=function bkSummaryHtml(){
 var s=__fsL100715.bkSummary();
 function row(a,b){return '<div class="cc-row"><span>'+a+'</span><b>'+b+'</b></div>'}
 return '<div class="card bk-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">烘焙交班检查</h3>'
  +row("烘焙 "+s.orders+" 单 · "+s.items+" 件",money(s.amt))
  +row("称重散装 "+s.weighed+" 件 · 现做饮品 "+s.drinks+" 杯","")
  +row("蛋糕定金已收",money(s.deposit))
  +row("蛋糕尾款已收",money(s.tail))
  +row("今日取货 "+s.bookingsToday+" 单 · 待制作/待取货 "+s.pending+" 单",
   s.pending?'<span style="color:#b42318">交班交代</span>':"无")
  +row("临期批次 "+s.nearBatches+" 批 · 临期折扣让利",money(s.nearDiscAmt))
  +row("会员单 "+s.memberOrders+" 单 · 退单 "+s.returns+" 单",money(s.returnAmt))
  +row("挂单 "+s.holds+" 单",s.holds?'<span style="color:#b42318">交班前确认</span>':"无")
  +'</div>'};
}
function __fsc100753(__fsL100715){
__fsL100715.v=((document.getElementById("bk-plu")||{}).value||"");
__fsL100715.__up.bkPluAdd(__fsL100715.v);
__fsL100715.pi=(document.getElementById("bk-plu"));
if(__fsL100715.pi)__fsL100715.pi.value=""
}
function __fsc100755(__fsL100715){
__fsL100715.__up.bkSeedOpen();
}
function __fsc100757(__fsL100715){
__fsL100715.__up.bkSeedApply();
}
function __fsc100759(__fsL100715){
S.bakeryMemberId=__fsL100715.el.getAttribute("data-id");
save();
render();
__fsL100715.m=(__fsL100715.__up.bkMember());
if(__fsL100715.m)toast("已绑会员："+__fsL100715.m.name)
}
function __fsc100761(__fsL100715){
S.bakeryMemberId="";
save();
render()
}
function __fsc100763(__fsL100715){
__fsL100715.__up._bkWeigh.jin=parseFloat(__fsL100715.el.getAttribute("data-v"))||0.5;
__fsL100715.__up.bkWeighRender()
}
function __fsc100765(__fsL100715){
__fsL100715.__up.bkWeighDo();
}
function __fsc100767(__fsL100715){
__fsL100715.pd=(dishById(__fsL100715.el.getAttribute("data-id")));
if(__fsL100715.pd)__fsL100715.__up.bkDrinkOpen(__fsL100715.pd)
}
function __fsc100769(__fsL100715){
__fsL100715.g=(__fsL100715.el.getAttribute("data-g"));__fsL100715.val=(__fsL100715.el.getAttribute("data-v"));
if(__fsL100715.g==="温度")__fsL100715.__up._bkDrink.temp=__fsL100715.val;
  else if(__fsL100715.g==="甜度")__fsL100715.__up._bkDrink.sweet=__fsL100715.val;
  else if(__fsL100715.g==="杯型")__fsL100715.__up._bkDrink.size=__fsL100715.val;
__fsL100715.__up.bkDrinkRender()
}
function __fsc100771(__fsL100715){
__fsL100715.__up.bkDrinkDo();
}
function __fsc100773(__fsL100715){
__fsL100715.__up.bkCakeOpen();
}
function __fsc100775(__fsL100715){
__fsL100715.__up.bkCakeSave();
}
function __fsc100777(__fsL100715){
__fsL100715.__up.bkBookingsOpen();
}
function __fsc100779(__fsL100715){
__fsL100715.r1=(__fsL100715.__up.bkData().reservations.filter(function(r){
   return r.id===__fsL100715.el.getAttribute("data-id")})[0]);
if(__fsL100715.r1)__fsL100715.__up.bkResTailAdd(__fsL100715.r1)
}
function __fsc100781(__fsL100715){
__fsL100715.r2=(__fsL100715.__up.bkData().reservations.filter(function(r){
   return r.id===__fsL100715.el.getAttribute("data-id")})[0]);
if(__fsL100715.r2){
   if(__fsL100715.a==="res-cancel")__fsL100715.r2.status="已取消";
   else __fsL100715.r2.status=__fsL100715.r2.status==="待制作"?"制作中"
    :__fsL100715.r2.status==="制作中"?"待取货":"已取货";
   if(typeof log==="function")log("蛋糕预订",__fsL100715.r2.customer+" "+__fsL100715.r2.cake+" → "+__fsL100715.r2.status);
   save();render();
   if(view==="bakery")closeModal();else __fsL100715.__up.bkBookingsOpen();
   toast(__fsL100715.r2.cake+"："+__fsL100715.r2.status)}
}
function __fsc100783(__fsL100715){
__fsL100715.__up.bkBatchOpen();
}
function __fsc100785(__fsL100715){
__fsL100715.__up.bkBatchRegister();
}
function __fsc100787(__fsL100715){
__fsL100715.__up.bkBatchAdd(__fsL100715.el.getAttribute("data-id"));
}
function __fsc100789(__fsL100715){
__fsL100715.b=(__fsL100715.__up.bkData());
if(__fsL100715.a==="batch-sold"){
   __fsL100715.bs=(__fsL100715.b.batches.filter(function(x){return x.id===__fsL100715.el.getAttribute("data-id")})[0]);
   if(__fsL100715.bs){__fsL100715.bs.status="已售完";toast(__fsL100715.bs.item+" 已售完")}}
  else{__fsL100715.b.batches=__fsL100715.b.batches.filter(function(x){
   return x.id!==__fsL100715.el.getAttribute("data-id")});toast("批次已下架")}
save();
__fsL100715.__up.bkBatchOpen();
render()
}
function __fsc100791(__fsL100715){
__fsL100715.__up.bkReturnOpen();
}
function __fsc100793(__fsL100715){
__fsL100715.q=((document.getElementById("bk-ret-q")||{}).value||"");
document.getElementById("bkRetRes").innerHTML=__fsL100715.__up.bkBillRowsHtml(__fsL100715.__up.bkFindBills(__fsL100715.q))
}
