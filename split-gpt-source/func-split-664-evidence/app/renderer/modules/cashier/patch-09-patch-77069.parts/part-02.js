/* ---------- 会员条：储值 / 积分 ---------- */
function bkMember(){return S.bakeryMemberId?memberById(S.bakeryMemberId):null}
function bkMemBarHtml(){
 var m=bkMember();
 if(m){
  var saveAmt=(typeof memberPriceSave==="function")?memberPriceSave(S.fastCart||[],m):0;
  var pts=Math.floor(orderTotal(S.fastCart||[]));
  return '<div class="bk-mem"><div class="row" style="align-items:center">'
   +'<span class="mem-tag">会员</span><b>'+esc(m.name)+'</b>'
   +'<span class="badge b-res">'+esc(m.level||"")+'</span>'
   +'<span class="muted">'+esc(maskPhone(m.phone||""))+' · 储值余额 '+money(m.balance||0)
   +' · 积分 '+(m.points||0)+'</span><span class="grow"></span>'
   +'<button class="btn" data-act="member-recharge-pick">储值</button>'
   +'<button class="btn" data-bk-act="mem-clear">取消</button></div>'
   +(saveAmt>0||pts>0?'<div class="muted" style="margin-top:4px">会员价预计省 '
     +money(saveAmt)+' · 预计积分 +'+pts+'（结账时结算）</div>':"")
   +'</div>'}
 return '<div class="bk-mem"><div class="row" style="align-items:center">'
  +'<span class="mem-tag">会员</span>'
  +'<input class="grow" inputmode="tel" autocomplete="off" placeholder="手机号 / 卡号绑会员"'
  +' aria-label="手机号搜索会员" oninput="bkMemInput(this.value)">'
  +'<button class="btn pri" data-act="join-fab">办会员</button>'
  +'<button class="btn" data-act="member-recharge-pick">储值</button>'
  +'</div><div id="bkMemRes"></div></div>'}
window.bkMemInput=function(v){
 var box=document.getElementById("bkMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-bk-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">储值 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};

/* ---------- 称重散装：PLU 入口 + 手动输重（电子秤未接通） ---------- */
var _bkWeigh=null;
function bkWeighOpen(d){
 _bkWeigh={id:d.id,jin:0.5};
 bkWeighRender()}
function bkWeighRender(){
 var d=dishById(_bkWeigh.id);if(!d)return;
 showModal("<h2>称重散装 · "+esc(d.name)+"</h2>"
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<span class="badge b-res">PLU '+(d.barcode?esc(d.barcode):"未绑")+'</span>'
  +'<span class="badge b-busy">电子秤未接通 · 手动输重</span>'
  +'<span class="badge b-busy">价签打印机未接通</span></div>'
  +'<div class="cols" style="margin-top:12px">'
  +'<label class="f"><span>重量（斤）</span><input id="bk-weigh-jin" type="number" min="0" step="0.01" inputmode="decimal" value="'+_bkWeigh.jin+'" oninput="bkWeighCalc()"></label>'
  +'<label class="f"><span>重量（克）</span><input id="bk-weigh-gram" type="number" min="0" step="10" inputmode="numeric" value="'+Math.round(_bkWeigh.jin*500)+'" oninput="bkWeighGram()"></label>'
  +'</div><div class="row" style="gap:8px;flex-wrap:wrap">'
  +[0.5,1,1.5,2].map(function(w){
    return '<button class="btn big" data-bk-act="weigh-quick" data-v="'+w+'">'+w+' 斤</button>'}).join("")
  +'</div><p style="font-size:19px;margin-top:12px">单价 '+money(d.price)+'/斤 · 应收 '
  +'<b class="money" id="bk-weigh-amt">'+money(bkR2(d.price*_bkWeigh.jin))+'</b></p>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bk-act="weigh-do">称重加入收银</button></div>',true)}
window.bkWeighCalc=function(){
 var d=dishById(_bkWeigh.id);if(!d)return;
 var jin=Math.max(0,parseFloat((document.getElementById("bk-weigh-jin")||{}).value)||0);
 _bkWeigh.jin=jin;
 var g=document.getElementById("bk-weigh-gram");if(g)g.value=Math.round(jin*500);
 var a=document.getElementById("bk-weigh-amt");if(a)a.textContent=money(bkR2(d.price*jin))};
window.bkWeighGram=function(){
 var gram=Math.max(0,parseFloat((document.getElementById("bk-weigh-gram")||{}).value)||0);
 var jinEl=document.getElementById("bk-weigh-jin");
 if(jinEl)jinEl.value=Math.round(gram/500*100)/100;
 bkWeighCalc()};
function bkWeighDo(){
 var d=dishById(_bkWeigh.id);if(!d)return;
 bkWeighCalc();
 var jin=bkR2(_bkWeigh.jin);
 if(jin<=0){toast("填称重重量");return}
 if(bkExpiredOnly(d)){toast(d.name+" 批次已过期，不能售卖，先下架");return}
 addToOrder(S.fastCart,d,1,"手动称重 "+jin+"斤",jin,null,
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
 save();closeModal();render();
 toast(d.name+" "+jin+"斤 "+money(bkR2(d.price*jin))+" 已加入收银")}
function bkPluAdd(raw){
 var q=String(raw||"").trim();
 if(!q){toast("输 PLU 或产品名");return}
 var d=S.dishes.filter(function(x){return x.barcode&&String(x.barcode)===q})[0]
  ||S.dishes.filter(function(x){return x.name===q})[0]
  ||S.dishes.filter(function(x){return BK_CATS.indexOf(x.cat)>=0
    &&(x.name.indexOf(q)>=0||(x.barcode&&String(x.barcode).indexOf(q)>=0))})[0];
 if(!d){toast("没找到这个 PLU/产品："+q);return}
 if(d.soldout){toast(d.name+" 已售罄");return}
 if(bkExpiredOnly(d)){toast(d.name+" 批次已过期，不能售卖，先下架");return}
 if(d.weighed){bkWeighOpen(d);return}
 if(bkIsDrinkDish(d)){bkDrinkOpen(d);return}
 addToOrder(S.fastCart,d,1,"",0,null,
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
 save();render();toast(d.name+" 已加入")}

/* ---------- 现做饮品：搭配 + 温度/甜度/杯型 ---------- */
var _bkDrink=null;
function bkDrinkOpen(d){
 _bkDrink={id:d.id,temp:"热",sweet:"标准糖",size:"中杯"};
 bkDrinkRender()}
function bkDrinkPrice(){
 var d=dishById(_bkDrink.id);if(!d)return 0;
 return bkR2(d.price+(_bkDrink.size==="大杯"?3:0))}
function bkDrinkRender(){
 var d=dishById(_bkDrink.id);if(!d)return;
 function chips(group,opts,cur){
  return '<div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">'
   +'<b style="min-width:44px">'+group+'</b>'
   +opts.map(function(o){
     return '<button class="btn big'+(cur===o?" pri":"")
      +'" data-bk-act="drink-opt" data-g="'+group+'" data-v="'+o+'">'+o+'</button>'}).join("")
   +'</div>'}
 showModal("<h2>现做饮品 · "+esc(d.name)+"</h2>"
  +chips("温度",["热","温热","正常冰","少冰","去冰"],_bkDrink.temp)
  +chips("甜度",["标准糖","少糖","无糖","多糖"],_bkDrink.sweet)
  +chips("杯型",["中杯","大杯"],_bkDrink.size)
  +'<p style="font-size:19px">应收 <b class="money">'+money(bkDrinkPrice())+'</b>'
  +(_bkDrink.size==="大杯"?' <span class="muted">（大杯 +3）</span>':"")+'</p>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bk-act="drink-do">加入收银</button></div>',true)}
function bkDrinkDo(){
 var d=dishById(_bkDrink.id);if(!d)return;
 addToOrder(S.fastCart,d,1,
  "现做 "+_bkDrink.temp+" "+_bkDrink.sweet+" "+_bkDrink.size,0,
  {label:_bkDrink.size,price:bkDrinkPrice(),exactPrice:true},
  typeof ctxMarketTable==="function"?ctxMarketTable("fast"):null);
 save();closeModal();render();
 toast(d.name+"（"+_bkDrink.temp+"·"+_bkDrink.sweet+"·"+_bkDrink.size+"）已加入")}
function bkPairHtml(){
 var items=bkItems(S.fastCart||[]);
 if(!items.length)return"";
 var hasDrink=items.some(bkIsDrinkLine);
 var hasBakery=items.some(function(i){return !bkIsDrinkLine(i)});
 if(!hasBakery)return"";
 if(hasDrink)return '<div class="bk-pair"><b>饮品搭配</b> '
  +'<span class="badge b-free">已搭配现做饮品</span></div>';
 var drinks=S.dishes.filter(function(d){
  return bkIsDrinkDish(d)&&!d.soldout}).slice(0,4);
 if(!drinks.length)return"";
 return '<div class="bk-pair"><div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">'
  +'<b>搭配现做饮品</b>'
  +drinks.map(function(d){
    return '<button class="btn" data-bk-act="pair-add" data-id="'+d.id+'">'
     +esc(d.name)+" "+money(d.price)+'</button>'}).join("")
  +'</div></div>'}

/* ---------- 生日蛋糕预订：规格/夹心/祝福语/取货/定金尾款 ---------- */
function bkCakePrice(cakeName,size){
 var c=bkData().cakes.filter(function(x){return x.name===cakeName})[0];
 if(!c)return 128;
 var m=String(c.sizes||"").match(new RegExp(String(size).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[^0-9]*(\\d+(?:\\.\\d+)?)"));
 return m?parseFloat(m[1]):(c.price||128)}
function bkCakeOpen(){
 var b=bkData(),c=bkCfg();
 var first=b.cakes[0]||{name:"鲜奶油蛋糕",price:128};
 var amt=bkCakePrice(first.name,"8寸");
 var dep=bkR2(amt*c.depositPct/100);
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
  +'<span style="font-size:19px">尾款 <b class="money" id="bkc-tail">'+money(bkR2(amt-dep))+'</b></span>'
  +'<label class="row" style="gap:6px"><input id="bkc-dep-cart" type="checkbox" checked>定金入收银一起结账</label>'
  +'<span class="badge b-busy">KDS 未接通 · 烘焙间看预订列表</span></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bk-act="cake-save">保存预订</button></div>',true)}
window.bkCakeCalc=function(reprice){
 var cake=(document.getElementById("bkc-cake")||{}).value;
 var size=(document.getElementById("bkc-size")||{}).value;
 var amtEl=document.getElementById("bkc-amount");
 var depEl=document.getElementById("bkc-deposit");
 if(reprice&&cake&&size&&amtEl){
  var amt=bkCakePrice(cake,size);amtEl.value=amt;
  if(depEl)depEl.value=bkR2(amt*bkCfg().depositPct/100)}
 var amt2=Math.max(0,parseFloat((amtEl||{}).value)||0);
 var dep2=Math.min(amt2,Math.max(0,parseFloat((depEl||{}).value)||0));
 var tail=document.getElementById("bkc-tail");
 if(tail)tail.textContent=money(bkR2(amt2-dep2))};
function bkCakeSave(){
 function v(id){return ((document.getElementById(id)||{}).value||"").trim()}
 var cust=v("bkc-customer");
 if(!cust){toast("填客户姓名");return}
 var amt=Math.max(0,parseFloat(v("bkc-amount"))||0);
 if(amt<=0){toast("填蛋糕金额");return}
 var dep=Math.min(amt,Math.max(0,parseFloat(v("bkc-deposit"))||0));
 var depCart=!!(document.getElementById("bkc-dep-cart")||{}).checked;
 var r={id:uid("bkr"),customer:cust,phone:v("bkc-phone"),
  cake:v("bkc-cake"),size:v("bkc-size"),flavor:v("bkc-flavor"),
  filling:v("bkc-filling"),blessing:v("bkc-blessing"),
  plaque:v("bkc-blessing"),candle:v("bkc-candle"),
  sugar:Math.max(0,parseInt(v("bkc-sugar"),10)||0),
  ice:Math.max(0,parseInt(v("bkc-ice"),10)||0),
  pickupDate:v("bkc-date")||(typeof localToday==="function"?localToday():today()),
  pickupTime:v("bkc-time")||"17:00",
  amount:amt,deposit:dep,tailInCart:false,depositInCart:false,
  note:v("bkc-note"),status:"待制作",
  createdDate:(typeof localToday==="function"?localToday():today())};
 bkData().reservations.unshift(r);
 if(dep>0&&depCart){
  S.fastCart.push({key:uid("i"),dishId:"",name:r.cake+" "+r.size+"定金",
   price:dep,qty:1,bkKind:"deposit",bkResId:r.id,
   note:"生日蛋糕预订 "+r.customer+" 取货 "+r.pickupDate+" "+r.pickupTime
    +" · "+r.filling+(r.blessing?" · 祝福语「"+r.blessing+"」":"")
    +" · 尾款 "+money(bkR2(amt-dep)),status:"new"});
  r.depositInCart=true}
 if(typeof log==="function")log("生日蛋糕预订",
  cust+" "+r.cake+" "+r.size+" 定金 "+money(dep)+" 尾款 "+money(bkR2(amt-dep)));
 save();closeModal();
 if(dep>0&&depCart&&view!=="fast")view="fast";
 render();
 toast("蛋糕预订已保存："+r.customer+" 取货 "+r.pickupDate+" "+r.pickupTime
  +" · 尾款 "+money(bkR2(amt-dep)))}
function bkResTail(r){return bkR2(Math.max(0,(r.amount||0)-(r.deposit||0)))}
function bkResRowHtml(r){
 var tail=bkResTail(r);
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
  +'</div>'}
function bkBookingsOpen(){
 var list=bkData().reservations.slice().sort(function(a,c){
  return (a.pickupDate+a.pickupTime)<(c.pickupDate+c.pickupTime)?-1:1});
 showModal("<h2>蛋糕预订 · 取货</h2>"
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<span class="badge b-res">待制作/待取货 '+bkPending().length+' 单</span>'
  +'<span class="badge b-busy">KDS 未接通 · 烘焙间看此列表</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri" data-bk-act="cake-open">新建生日蛋糕预订</button></div>'
  +(list.length?list.map(bkResRowHtml).join("")
    :'<p class="muted">暂无蛋糕预订</p>')
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)}
function bkResTailAdd(r){
 var tail=bkResTail(r);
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
 toast(r.cake+"尾款 "+money(tail)+" 已入收银，结账收款")}

