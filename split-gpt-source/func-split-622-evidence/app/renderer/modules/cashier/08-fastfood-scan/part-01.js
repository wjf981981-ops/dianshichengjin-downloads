/* split-deep2: modules/cashier/08-fastfood-scan.js 第2-791行 (part 1/3), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 08-fastfood-scan.js：快餐叫号/验券扫码（原 index.html 20297-22399 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 快餐 + 叫号 ---------- */

/* ---------- 不同语言操作习惯：韩先付费+服务铃 / 日餐券 / 美小费+税 ---------- */
function ensureHabits(){
 if(!S.localeHabits)S.localeHabits={prepay:false,taxRate:8,tipPct:18,
  splitN:2,tickets:[],bellCount:0,lastBell:""};
 if(!Array.isArray(S.localeHabits.tickets))S.localeHabits.tickets=[];
 return S.localeHabits}
function habitPanelHtml(){
 if(isRetailMode())return ""; /* 零售没有服务员/后付费/餐券/小费，结账不显示习惯面板 */
 var hb=ensureHabits(),lang=S.uiLang||"zh";
 if(lang!=="ko"&&lang!=="ja"&&lang!=="en")return ""; /* 中文快餐不显示本地习惯/先付费面板 */
 var total=orderTotal(S.fastCart);
 var h='<div style="margin-top:14px;padding:14px;border:2px solid var(--primary);border-radius:14px">';
 if(lang==="ko"){
  h+='<b style="font-size:17px">🇰🇷 韩国习惯 선불 · 호출벨</b>'
   +'<div class="row" style="margin-top:10px">'
   +'<button class="btn big'+(hb.prepay?" pri":"")+'" data-act="habit-prepay">先付费 선불 '
   +(hb.prepay?"开":"关")+'</button>'
   +'<button class="btn big pri" data-act="habit-bell">🔔 服务铃 호출벨</button></div>'
   +'<p class="muted">先付费开着时不能挂单，先结账再出餐；客人按服务铃呼叫服务员'
   +(hb.bellCount?' · 已呼叫 '+hb.bellCount+' 次（'+esc(hb.lastBell)+'）':"")+'。</p>';
 }else if(lang==="ja"){
  h+='<b style="font-size:17px">🇯🇵 日本习惯 食券 · 税込</b>'
   +'<div class="row" style="margin-top:10px">'
   +'<button class="btn big'+(hb.prepay?" pri":"")+'" data-act="habit-prepay">先付费 先払い '
   +(hb.prepay?"开":"关")+'</button>'
   +'<button class="btn big pri" data-act="habit-ticket-issue">发行餐券 食券発行</button></div>'
   +'<p class="muted">客人先在餐券机买券，凭券取餐；价格为含税价 税込。</p>'
   +(hb.tickets.length?hb.tickets.slice(0,6).map(function(t){
      return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
       +'<span class="grow"><b>'+esc(t.code)+'</b> '+money(t.amount)
       +' <span class="badge '+(t.status==="未使用"?"b-busy":"b-free")+'">'
       +esc(t.status)+'</span> <span class="muted">'+esc(t.time)+'</span></span>'
       +(t.status==="未使用"
         ?'<button class="btn" data-act="habit-ticket-redeem" data-id="'+t.id+'">核销</button>'
         :"")+'</div>'}).join("")
     :'<p class="muted">暂无餐券，点上面发行。</p>');
 }else if(lang==="en"){
  var per=hb.splitN>0?total/hb.splitN:total;
  h+='<b style="font-size:17px">🇺🇸 US habits · Tax &amp; Tip</b>'
   +'<div class="row" style="margin-top:10px;align-items:center">'
   +'<span>税率 Sales tax</span>'
   +'<input id="habit-tax-rate" type="number" min="0" step="0.1" aria-label="税率" value="'
   +hb.taxRate+'" style="width:90px;min-height:48px">%'
   +'<button class="btn big" data-act="habit-tax">加税费 Add tax</button></div>'
   +'<div class="row" style="margin-top:10px"><span style="align-self:center">小费 Tip</span>'
   +[15,18,20,25].map(function(pct){
      return '<button class="btn big'+(hb.tipPct===pct?" pri":"")
       +'" data-act="habit-tip" data-v="'+pct+'">'+pct+'%</button>'}).join("")
   +'</div><div class="row" style="margin-top:10px;align-items:center">'
   +'<span>分摊 Split</span>'
   +[2,3,4].map(function(n){
      return '<button class="btn'+(hb.splitN===n?" pri":"")
       +'" data-act="habit-split" data-v="'+n+'">'+n+' 人</button>'}).join("")
   +'<span class="grow"></span><span>每人 <b class="money">'+money(per)+'</b></span></div>';
 }
 return h+'</div>'}
function habitBaseTotal(){
 return S.fastCart.filter(function(i){
  return i.name.indexOf("税费")!==0&&i.name.indexOf("小费")!==0})
  .reduce(function(a,i){return a+i.price*i.qty},0)}
var FAST_CATS=["人气套餐","主食","炸鸡小食","披萨意面","饮料","甜品","儿童餐","加购小食"];
function __fsc1608(L){
ensureCoffeeMenu();
L._cc=(["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"]);
L.cats=(bizModeName()==="咖啡"?L._cc.filter(function(c){return S.cats.indexOf(c)>=0}).concat(
  S.cats.filter(function(c){return L._cc.indexOf(c)<0})):S.cats.slice());
if(!fastCat)fastCat="全部";
if(L.cats.indexOf("全部")<0){L._fai=(L.cats.indexOf("套餐"));L.cats.splice(L._fai>=0?L._fai+1:L.cats.length,0,"全部")}
L._ff=(isFastFoodMode());
L.h=(cxSosBannerHtml()+modeStripHtml()+dualOrderBarHtml("fast")+'<div class="row" style="margin-bottom:12px"><b style="font-size:16px">'+fastLabel()+'模式</b>'
  +'<span class="grow"></span>'+fastCallBtnHtml()+'<button class="voice" id="voiceBtn" data-act="voice-fast">AI语音点餐</button>'
  +'<button class="btn red" data-act="soldout-open">沽清</button>'
  +(S.settings.tempDish?'<button class="btn" data-act="temp-dish-fast">＋ 临时菜</button>':"")+"</div>");
if(L._ff){
  L._seedMissing=(FAST_CATS.filter(function(c){return S.cats.indexOf(c)<0}));
  L.h+='<div class="fast3"><div class="fast-cats">'
   +(L._seedMissing.length?'<button class="seed" data-act="fast-cat-seed">套用快餐分类</button>':"")
   +L.cats.map(function(c){
     var cnt=c==="全部"?S.dishes.length:S.dishes.filter(function(d){return d.cat===c}).length;
     return '<button data-act="fast-cat" data-c="'+esc(c)+'" class="'+(fastCat===c?"on":"")+'"><span>'+esc(c)+(fastCat===c?" ▾":" ▸")+'</span><span class="cnt">'+cnt+"</span></button>"}).join("")
   +'</div><div class="order-main">'+dishSearchUnitHtml("fast",fastQ,'<input id="fastSearch" class="grow dish-search-big" placeholder="🔍 搜菜名 / 拼音字母 / 扫条码" value="'+esc(fastQ)+'" oninput="fastSearchInput(this.value)">','<button class="btn" data-act="fast-search">搜索</button>')
   +dishGrid(fastCat,fastQ,"add-fast",null)+"</div>";
 }else{
 L.h+='<div class="orderwrap"><div class="order-main">'+dishSearchUnitHtml("fast",fastQ,'<input id="fastSearch" class="grow dish-search-big" placeholder="🔍 搜菜名 / 拼音字母 / 扫条码" value="'+esc(fastQ)+'" oninput="fastSearchInput(this.value)">','<button class="btn" data-act="fast-search">搜索</button>')
  +'<div class="cats">'+L.cats.map(function(c){
   return '<button data-act="fast-cat" data-c="'+esc(c)+'" class="'+(fastCat===c?"on":"")+'">'+esc(c)+(fastCat===c?" ▾":" ▸")+"</button>"}).join("")+"</div>"
  +dishGrid(fastCat,fastQ,"add-fast",null)+"</div>";
 }
}
function __fsc1609(L){
L.h+='<div class="card cart"><h3>'+fastLabel()+'订单</h3>'
  +((bizModeName()==="快餐"||bizModeName()==="奶茶")
   ?'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">'
    +["堂食","打包","自取"].map(function(x){return '<button class="btn big'+((S.fastOrderType||"堂食")===x?" pri":"")+'" data-act="fast-type" data-t="'+x+'">'+x+'</button>'}).join("")+'</div>'
    +(S.fastNote?'<div class="muted" style="margin-bottom:8px">整单备注：'+esc(S.fastNote)+'</div>':"")
    +(bizModeName()==="奶茶"?modeOpsHtml("fast",null):"")
   :"")
  +cartHtml(S.fastCart,"fast")+(bizModeName()==="奶茶"?"":modeOpsHtml("fast",null))
  +'<div class="row" style="margin-top:12px"><span>合计</span><span class="grow"></span><span class="money" style="font-size:22px">'+money(orderTotal(S.fastCart))+"</span></div>"
  +habitPanelHtml()
    +'<div style="margin-top:12px"><div class="muted" style="margin-bottom:6px">快捷支付</div><div class="row">'
  +[["微信扫码",S.settings.payWechat!==false],["支付宝",S.settings.payAlipay!==false],
    ["现金",S.settings.payCash!==false],["刷卡",S.settings.payCard!==false]]
   .filter(function(x){return x[1]}).map(function(x){var p=x[0];
    return '<button class="btn pri big grow" data-act="fast-pay" data-p="'+p+'">'+p+"</button>"}).join("")
  +'</div></div>'
  +(bizModeName()==="快餐"
   ?'<div style="margin-top:12px"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">'
    +'<button class="btn big" data-act="fast-hold">挂单</button>'
    +'<button class="btn big" data-act="go" data-v="holds">取单'+(S.holds.length?"（"+S.holds.length+"）":"")+'</button>'
    +'<button class="btn big" data-act="fast-clear">清空</button>'
    +'<button class="btn big" data-act="fast-note">整单备注</button>'
    +'</div><div class="muted" style="margin:12px 0 6px">快捷功能</div>'
    +'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'
    +'<button class="btn pri big" data-act="join-fab">办会员</button>'
    +'<button class="btn big" data-act="member-recharge-pick">储值</button>'
    +'<button class="btn teal big" data-act="fast-quick-coupon">优惠券验券</button>'
    +'<button class="btn big" data-act="go" data-v="bills">退单</button>'
    +'<button class="btn big" data-act="go" data-v="bills">账单重打</button>'
    +'<button class="btn teal big" data-act="drawer-open">开钱箱</button>'
    +'</div><div class="row" style="margin-top:8px"><button class="btn grow" data-act="fast-checkout">更多结账方式 <small>F4</small></button></div></div>'
   :(bizModeName()==="奶茶"||bizModeName()==="咖啡")
   ?'<div style="margin-top:12px"><div class="muted" style="margin-bottom:6px">快捷功能</div>'
    +'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">'
    +'<button class="btn big" data-act="fast-hold">挂单</button>'
    +'<button class="btn big" data-act="go" data-v="holds">取单'+(S.holds.length?"（"+S.holds.length+"）":"")+'</button>'
    +'<button class="btn big" data-act="fast-clear">清空</button>'
    +(showFastCallBtn()?'<button class="btn big" data-act="fast-call-open" style="background:#16a34a;color:#fff;border-color:#15803d;font-weight:800">叫号</button>':'<button class="btn big" disabled>叫号</button>')
    +'<button class="btn pri big" data-act="join-fab">办会员</button>'
    +'<button class="btn big" data-act="fast-quick-card">会员查卡</button>'
    +'<button class="btn big" data-act="member-recharge-pick">储值</button>'
    +'<button class="btn teal big" data-act="fast-quick-coupon">优惠券验券</button>'
    +'<button class="btn big" data-act="fast-note">整单备注</button>'
    +'<button class="btn big" data-act="go" data-v="bills">账单/重打</button>'
    +'<button class="btn big" data-act="temp-dish-fast">临时菜</button>'
    +'<button class="btn teal big" data-act="drawer-open">开钱箱</button>'
    +'</div><div class="row" style="margin-top:8px"><button class="btn grow" data-act="fast-checkout">更多结账方式 <small>F4</small></button></div></div>'
   :(bizModeName()==="零售"
   ?'<div style="margin-top:12px"><div class="muted" style="margin-bottom:6px">快捷功能</div>'
    +'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">'
    +'<button class="btn pri big" data-act="retail-scan" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">扫码入单</button>'
    +'<button class="btn big" data-act="fast-hold" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">挂单</button>'
    +'<button class="btn big" data-act="go" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px" data-v="holds">取单'+(S.holds.length?"（"+S.holds.length+"）":"")+'</button>'
    +'<button class="btn big" data-act="fast-clear" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">清空</button>'
    +'<button class="btn pri big" data-act="join-fab" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">办会员</button>'
    +'<button class="btn big" data-act="fast-quick-card" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">会员查卡</button>'
    +'<button class="btn big" data-act="member-recharge-pick" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">储值</button>'
    +'<button class="btn teal big" data-act="fast-quick-coupon" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">优惠券验券</button>'
    +'<button class="btn big" data-act="temp-dish-fast" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">临时商品</button>'
    +'<button class="btn big" data-act="retail-weigh" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">称重</button>'
    +'<button class="btn big" data-act="retail-price" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">查价</button>'
    +'<button class="btn big" data-act="retail-heat" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">加热</button>'
    +'<button class="btn big" data-act="retail-bag" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">购物袋</button>'
    +'<button class="btn big" data-act="go" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px" data-v="bills">退货</button>'
    +'<button class="btn big" data-act="retail-reprint" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">重打小票</button>'
    +'<button class="btn teal big" data-act="drawer-open" style="white-space:nowrap;font-size:15px;padding-left:2px;padding-right:2px">开钱箱</button>'
    +'</div><div class="row" style="margin-top:8px"><button class="btn grow" data-act="fast-checkout">更多结账方式 <small>F4</small></button></div></div>'
   :'<div class="row" style="margin-top:10px"><button class="btn grow" data-act="fast-checkout">更多结账方式 <small>F4</small></button>'
    +'<button class="btn grow" data-act="fast-hold">挂单 <small>Ctrl+S</small></button>'
    +'<button class="btn grow" data-act="go" data-v="holds">取单'+(S.holds.length?"（"+S.holds.length+"）":"")+'</button>'
    +'<button class="btn grow" data-act="fast-clear">清空</button></div>'))
  +"</div></div>";
L.h+=fastCallDrawerHtml();
return {__r:1,v:(L.h)}
}
function vFast(){var L={__this:this,__args:arguments};var __hs=[__fsc1608,__fsc1609];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* 零售：商品库存按条码/同名绑定库存批次；临期促销、过期拦截 */
function retailInvOf(d){if(!d||!Array.isArray(S.inventory))return null;
 return S.inventory.filter(function(i){return d.barcode&&i.barcode&&String(i.barcode)===String(d.barcode)})[0]
  ||S.inventory.filter(function(i){return i.name===d.name})[0]||null}
function retailBatchState(d){var inv=retailInvOf(d);if(!inv)return null;
 var bs=(inv.batches||[]).filter(function(b){return b.qty>0.0001});
 if(!bs.length)return{inv:inv,expired:false,near:false,days:999};
 var days=bs.map(function(b){return b.expire?Math.round((new Date(b.expire+"T00:00:00")-new Date(localToday()+"T00:00:00"))/86400000):999});
 var minD=Math.min.apply(null,days);
 var warn=(S.stockRules&&S.stockRules.expireDays)||3;
 return{inv:inv,days:minD,expired:minD<0&&days.every(function(x){return x<0}),
  near:minD>=0&&minD<=warn}}
function retailGuard(d){if(!isRetailMode())return true;
 var st=retailBatchState(d);if(!st)return true;
 if(st.expired){toast(d.name+" 已过期，不能售卖，先下架报损");return false}
 if(st.near)toast(d.name+" 临期（剩"+st.days+"天），先卖这批");
 return true}
/* 称重条码：EAN-13 店内码 20-29 开头，PLU 5位 + 重量(克)/金额(分) 5位 + 校验位 */
function ean13Ok(code){if(!/^\d{13}$/.test(code))return false;
 var sum=0;for(var i=0;i<12;i++)sum+=parseInt(code[i],10)*(i%2?3:1);
 return (10-sum%10)%10===parseInt(code[12],10)}
function parseWeighBarcode(q){q=String(q||"").trim();
 if(!/^2\d{12}$/.test(q)||!ean13Ok(q))return null;
 var plu=q.slice(2,7),val=parseInt(q.slice(7,12),10);
 var d=S.dishes.filter(function(x){return x.barcode&&
   (String(x.barcode)===plu||String(x.barcode).replace(/^0+/,"")===plu.replace(/^0+/,""))})[0];
 if(!d||val<=0)return null;
 if((d.weighCodeMode||"weight")==="amount")
  return{dish:d,amount:val/100,weight:d.price>0?Math.round(val/100/d.price*1000)/1000:0};
 return{dish:d,grams:val,weight:Math.round(val/500*1000)/1000}}
var _scanLast={code:"",at:0};
function scanGuard(code){
 /* T494 条码长度上限统一256(与devices.parseScan一致); T490/T492 同码1秒内防抖拦截 */
 code=String(code||"").trim();
 if(code.length>256){toast("条码太长（"+code.length+"位，上限256），已拦截，请检查扫码枪");
  if(typeof log==="function")log("扫码拦截","超长条码 "+code.length+"位");return false}
 var now=Date.now();
 if(code&&code===_scanLast.code&&now-_scanLast.at<1000){
  toast("重复扫码已拦截："+code.slice(0,40)+"（1秒内同码只加一次）");
  if(typeof log==="function")log("重复扫码拦截",code.slice(0,80));return false}
 _scanLast={code:code,at:now};return true}
function scanUnknown(code,src){
 /* T493 未知码记录+去向提示(任何界面都记) */
 if(!Array.isArray(S.unknownScans))S.unknownScans=[];
 S.unknownScans.unshift({code:String(code).slice(0,256),src:src||"",view:typeof view!=="undefined"?view:"",
  at:new Date().toLocaleString("zh-CN",{hour12:false})});
 S.unknownScans=S.unknownScans.slice(0,100);
 if(typeof log==="function")log("未知扫码",String(code).slice(0,80));
 toast("没找到这个条码/菜品："+String(code).slice(0,60)+"，已记录；到菜品设置给菜品绑条码后再扫");
 try{save()}catch(e){}}
function scanConfirmAdd(id){
 var d=S.dishes.filter(function(x){return String(x.id)===String(id)})[0];
 if(!d)return;closeModal();
 _scanLast={code:"",at:0};
 if(d.combo)comboModal(d,"fast");else if(d.weighed)weighModal(d,"fast");
 else if(dishHasSpec(d))specModal(d,"fast");
 else{addToOrder(S.fastCart,d,1,"",0,null,ctxMarketTable("fast"));render();
  toast(d.name+" 已加入")}}
function __fsc102257(__fsL102256){
__fsL102256.q=String(__fsL102256.q||"").trim();
if(!__fsL102256.q)return {__r:1,v:undefined};
if(!scanGuard(__fsL102256.q))return {__r:1,v:undefined};
__fsL102256.wb=(parseWeighBarcode(__fsL102256.q));
if(__fsL102256.wb){__fsL102256.wd=(__fsL102256.wb.dish);
  if(__fsL102256.wd.soldout){toast(__fsL102256.wd.name+" 已沽清");return {__r:1,v:undefined};}
  if(!retailGuard(__fsL102256.wd))return {__r:1,v:undefined};
  fastQ="";
  if(__fsL102256.wb.amount>0)addToOrder(S.fastCart,__fsL102256.wd,1,"称重条码",__fsL102256.wb.weight,
   {label:"称重条码",price:__fsL102256.wb.amount,exactPrice:true},ctxMarketTable("fast"));
  else addToOrder(S.fastCart,__fsL102256.wd,1,"称重条码 "+__fsL102256.wb.grams+"克",__fsL102256.wb.weight,null,ctxMarketTable("fast"));
  render();toast(__fsL102256.wd.name+" "+__fsL102256.wb.weight+"斤 已加入");
  __fsL102256.inp2=(document.getElementById("fastSearch"));if(__fsL102256.inp2)__fsL102256.inp2.focus();return {__r:1,v:undefined};}
__fsL102256.d=(S.dishes.filter(function(x){return x.barcode&&String(x.barcode)===__fsL102256.q})[0]
  ||S.dishes.filter(function(x){return x.name===__fsL102256.q})[0]);
}
function __fsc102258(__fsL102256){
if(!__fsL102256.d){
  __fsL102256.fuzzy=(S.dishes.filter(function(x){return x.name.indexOf(__fsL102256.q)>=0
   ||(x.barcode&&String(x.barcode).indexOf(__fsL102256.q)>=0)}).slice(0,8));
  if(__fsL102256.fuzzy.length&&typeof showModal==="function"){
   showModal("<h2>扫到相近菜品，确认是哪一个</h2><p class=muted>扫码内容："+esc(__fsL102256.q.slice(0,60))
    +"，不是精确条码，不会自动加入</p>"
    +__fsL102256.fuzzy.map(function(x){return '<button class="btn big" style="display:block;width:100%;margin:8px 0" '
     +'onclick="scanConfirmAdd(\''+esc(String(x.id).replace(/'/g,""))+'\')">'
     +esc(x.name)+" ¥"+(+x.price||0)+"</button>"}).join("")
    +'<div class="foot"><button class="btn" data-act="close">取消，不加</button></div>');
   return {__r:1,v:undefined};}
  scanUnknown(__fsL102256.q,"扫码");return {__r:1,v:undefined};}
if(__fsL102256.d.soldout){toast(__fsL102256.d.name+" 已沽清");return {__r:1,v:undefined};}
if(!retailGuard(__fsL102256.d))return {__r:1,v:undefined};
__fsL102256.dms=(dishMarketState(__fsL102256.d,ctxMarketTable("fast")));
if(!__fsL102256.dms.ok){toast(__fsL102256.d.name+" "+__fsL102256.dms.reason);return {__r:1,v:undefined};}
fastQ="";
}
function __fsc102259(__fsL102256){
if(__fsL102256.d.combo)comboModal(__fsL102256.d,"fast");else if(__fsL102256.d.weighed)weighModal(__fsL102256.d,"fast");
 else if(dishHasSpec(__fsL102256.d))specModal(__fsL102256.d,"fast");
 else{addToOrder(S.fastCart,__fsL102256.d,1,"",0,null,ctxMarketTable("fast"));render();
  toast(__fsL102256.d.name+" 已加入");
  __fsL102256.inp=(document.getElementById("fastSearch"));if(__fsL102256.inp)__fsL102256.inp.focus()}
}
function fastScanAdd(q){var __fsL102256={__this:this,__args:arguments};__fsL102256.q=q;var __hs=[__fsc102257,__fsc102258,__fsc102259];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102256);if(__o&&__o.__r)return __o.v}}
document.addEventListener("keydown",function(e){
 if(e.key==="Enter"&&e.target&&e.target.id==="fastSearch"){
  e.preventDefault();fastScanAdd(e.target.value)}});
/* 小助手语音：只保留小助手。录音/上传语音可设为小助手音色；
   匹配用途或触发句时直接播录音，动态文字按录音测出的音高调整小助手语调。 */
var VOICE_TYPES={
 meadow:{name:"温柔甜美女声·客服小助手（默认·290句）",gender:"f",pitch:1.05,rateMul:0.92,prefer:["Xiaoxiao","晓晓","Xiaoyi","晓伊","Huihui","Tingting"]},
 sweet:{name:"甜美女声",gender:"f",pitch:1.25,rateMul:1.0,prefer:["Xiaoxiao","晓晓"]},
 yujie:{name:"温柔御姐",gender:"f",pitch:0.9,rateMul:0.9,prefer:["Xiaoyi","晓伊"]},
 girl:{name:"活泼少女",gender:"f",pitch:1.45,rateMul:1.12,prefer:["Xiaoxiao","晓晓"]},
 magnetic:{name:"磁性男声",gender:"m",pitch:0.75,rateMul:0.92,prefer:["Yunxi","云希","Kangkang"]},
 uncle:{name:"沉稳大叔",gender:"m",pitch:0.6,rateMul:0.85,prefer:["Yunyang","云扬"]},
 sunny:{name:"阳光青年",gender:"m",pitch:1.05,rateMul:1.05,prefer:["Yunxi","云希"]},
 child:{name:"童声",gender:"f",pitch:1.8,rateMul:1.05,prefer:["Xiaoxiao","晓晓"]},
 anime:{name:"动漫声",gender:"f",pitch:1.6,rateMul:1.15,prefer:["Xiaoyi","晓伊"]},
 dongbei:{name:"东北腔",gender:"m",pitch:0.95,rateMul:1.08,prefer:["Yunxi","云希"]},
 sichuan:{name:"四川腔",gender:"f",pitch:1.15,rateMul:1.05,prefer:["Xiaoxiao","晓晓"]},
 cantonese:{name:"粤语",gender:"f",pitch:1.1,rateMul:0.95,prefer:["Tracy","Sin-ji","粤"]},
 taiwan:{name:"台湾腔",gender:"f",pitch:1.2,rateMul:0.95,prefer:["Mei-Jia","Tingting","HanHan"]},
 news:{name:"新闻播报",gender:"m",pitch:0.9,rateMul:0.95,prefer:["Yunyang","云扬"]},
 service:{name:"客服声",gender:"f",pitch:1.1,rateMul:0.98,prefer:["Xiaoyi","晓伊"]},
 robot:{name:"机器人",gender:"m",pitch:0.5,rateMul:0.9,prefer:["Kangkang"]},
 elder:{name:"慈祥老人",gender:"m",pitch:0.7,rateMul:0.78,prefer:["Yunyang","云扬"]},
 boss:{name:"霸气老板",gender:"m",pitch:0.65,rateMul:0.88,prefer:["Yunxi","云希"]},
 soft:{name:"轻声细语",gender:"f",pitch:1.0,rateMul:0.8,prefer:["Xiaoxiao","晓晓"]},
 fast:{name:"快嘴报菜",gender:"m",pitch:1.1,rateMul:1.35,prefer:["Yunxi","云希"]},
 slow:{name:"慢速清晰",gender:"f",pitch:1.0,rateMul:0.7,prefer:["Huihui"]},
 english:{name:"英文女声",gender:"f",pitch:1.1,rateMul:0.95,prefer:["Zira","Samantha","Aria"]}};
function voiceOptionsHtml(current){
 return Object.keys(VOICE_TYPES).map(function(k){
  return '<option value="'+k+'"'+(k===(current||"meadow")?" selected":"")+'>'
   +esc(voiceCustomName(k,VOICE_TYPES[k].name))+'</option>'}).join("")}
function voiceChipsHtml(act,current){
 var v=ensureVoiceCfg(),on=!(v.systemVoiceURI||v.systemVoiceName);
 return '<div class="voice-chips" role="group" aria-label="客服小助手">'
  +Object.keys(VOICE_TYPES).map(function(k){
    return '<button data-act="'+act+'" data-v="'+k+'" class="'
     +((on&&(current||"meadow")===k)?"on":"")+'">'
     +esc(voiceCustomName(k,VOICE_TYPES[k].name))+'</button>'}).join("")
  +'</div>'}
/* 电脑全部语音（外国语音）：列 speechSynthesis 实际给出的每一把嗓音，
   可选、可改自定义名称/分类、可勾选批量导出；客服小助手预合成包保留，
   选中外国语音后真用那把嗓子播报，不再播预合成包。 */
function systemVoices(){try{return (window.speechSynthesis?speechSynthesis.getVoices()||[]:[]).slice()}catch(e){return[]}}
function voiceLangName(lang){lang=String(lang||"");
 var ui=(typeof S!=="undefined"&&S&&S.uiLang)||"zh";
 var locale={zh:"zh-CN",tw:"zh-TW",en:"en",ja:"ja",ko:"ko"}[ui]||"zh-CN";
 try{if(window.Intl&&Intl.DisplayNames){var dn=new Intl.DisplayNames([locale],{type:"language"});
  var base=lang.split("-")[0],name=dn.of(base);if(name&&name!==base)return name}}catch(e){}
 return lang||"—"}
function systemVoiceKey(x){return [x.voiceURI||"",x.name||"",x.lang||""].join("\u0001")}
function savedSystemVoiceKey(v){return [v.systemVoiceURI||"",v.systemVoiceName||"",v.systemVoiceLang||""].join("\u0001")}
function voiceCustomName(k,f){var v=ensureVoiceCfg();return (v.customNames&&v.customNames[k])||f||""}
function voiceCustomCat(k,f){var v=ensureVoiceCfg();return (v.customCats&&v.customCats[k])||f||""}
function sortedSystemVoices(){
 var rank={zh:0,en:1,ja:2,ko:3,fr:4,de:5,es:6,pt:7,it:8,ru:9,ar:10,hi:11,th:12,vi:13,id:14,nl:15,pl:16,tr:17};
 return systemVoices().sort(function(a,b){
  var la=String(a.lang||"").toLowerCase(),lb=String(b.lang||"").toLowerCase();
  var ra=rank[la.split("-")[0]]==null?99:rank[la.split("-")[0]];
  var rb=rank[lb.split("-")[0]]==null?99:rank[lb.split("-")[0]];
  if(ra!==rb)return ra-rb;if(la!==lb)return la<lb?-1:1;
  var na=/natural|neural/i.test(a.name||"")?0:/online/i.test(a.name||"")?1:2;
  var nb=/natural|neural/i.test(b.name||"")?0:/online/i.test(b.name||"")?1:2;
  if(na!==nb)return na-nb;
  return String(a.name||"").localeCompare(String(b.name||""))})}
function selectedSystemVoice(){var v=ensureVoiceCfg();
 if(!v.systemVoiceURI&&!v.systemVoiceName)return null;
 var vs=systemVoices(),key=savedSystemVoiceKey(v);
 return vs.filter(function(x){return systemVoiceKey(x)===key})[0]
  ||vs.filter(function(x){return v.systemVoiceURI&&x.voiceURI===v.systemVoiceURI})[0]
  ||vs.filter(function(x){return x.name===v.systemVoiceName&&String(x.lang||"").toLowerCase()===String(v.systemVoiceLang||"").toLowerCase()})[0]||null}
function systemVoiceDefaultCat(x){return String(x.lang||"").toLowerCase().indexOf("zh")===0?"中文语音":"外国语音"}
function systemVoiceLabel(x){var k=systemVoiceKey(x),c=voiceCustomName(k,"");
 return (c?c+"（"+(x.name||"—")+"）":(x.name||"—"))+" · "+voiceLangName(x.lang)+"（"+(x.lang||"—")+"）"
  +(/natural|neural/i.test(x.name||"")?" · 神经语音":"")+(x.localService?"":" · 在线")}
function voiceExportKeys(){var v=ensureVoiceCfg();
 if(!Array.isArray(v.exportKeys))v.exportKeys=[];return v.exportKeys}
function systemVoiceCategories(){
 var cats=["全部","客服小助手","外国语音","中文语音","录音 · 上传语音"],v=ensureVoiceCfg();
 Object.keys(v.customCats||{}).forEach(function(k){var c=v.customCats[k];
  if(c&&cats.indexOf(c)<0)cats.push(c)});
 voiceRecordings().forEach(function(r){var c=voiceRecordCatName(r.cat);
  if(cats.indexOf(c)<0)cats.push(c)});return cats}
function voiceRowHtml(key,label,cat,search,active,previewFn,useFn){
 var ek=encodeURIComponent(key);
 return '<div class="sys-voice-item'+(active?" active":"")+'" data-voice-row data-cat="'+esc(cat)+'" data-search="'+esc(search)+'">'
  +'<input type="checkbox" data-voice-export="'+esc(ek)+'" aria-label="勾选导出"'
  +(voiceExportKeys().indexOf(key)>=0?" checked":"")+' onchange="toggleVoiceExport(this)">'
  +'<div><div class="sys-voice-name">'+esc(label)+'</div><div class="sys-voice-cat">'+esc(cat)+'</div></div>'
  +'<input value="'+esc(voiceCustomName(key,""))+'" placeholder="自定义名称" aria-label="自定义名称" onchange="updateVoiceCustom(\''+esc(ek)+'\',\'name\',this.value)">'
  +'<input value="'+esc(voiceCustomCat(key,""))+'" placeholder="自定义分类" aria-label="自定义分类" onchange="updateVoiceCustom(\''+esc(ek)+'\',\'cat\',this.value)">'
  +'<div class="voice-record-actions"><button class="btn" onclick="'+previewFn+'">试听</button>'
  +'<button class="btn'+(active?" pri":"")+'" onclick="'+useFn+'">'+(active?"使用中":"使用")+'</button></div></div>'}
function systemVoicePickerHtml(prefix){
 var v=ensureVoiceCfg(),vs=sortedSystemVoices();
 var foreign=vs.filter(function(x){return String(x.lang||"").toLowerCase().indexOf("zh")!==0}).length;
 var mCat=voiceCustomCat("meadow","客服小助手");
 var h='<div class="sys-voice" id="'+prefix+'-sys-voice"><div class="sys-voice-head">'
  +'<b>电脑全部语音（外国语音）</b><span class="muted">'
  +(vs.length?("共 "+vs.length+" 个 · 外国语音 "+foreign+" 个"):"正在读取电脑语音…")+'</span></div>'
  +'<div class="sys-voice-tools">'
  +'<input type="search" placeholder="搜语音名字、语言或分类" aria-label="搜语音" oninput="filterSystemVoiceRows(\''+escJs(prefix)+'\',this.value)">'
  +'<select aria-label="语音分类" onchange="filterSystemVoiceCat(\''+escJs(prefix)+'\',this.value)">'
  +systemVoiceCategories().map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>'}).join("")+'</select>'
  +'<button class="btn" onclick="selectVoiceExportAll(\''+escJs(prefix)+'\',true)">全选导出</button>'
  +'<button class="btn" onclick="selectVoiceExportAll(\''+escJs(prefix)+'\',false)">全不选</button>'
  +'<button class="btn" onclick="selectVoiceExportForeign(\''+escJs(prefix)+'\')">只选外国语音</button>'
  +'<button class="btn pri" onclick="exportSelectedVoices()">导出选中语音</button>'
  +'<label class="btn teal">导入语音包<input type="file" accept=".json,application/json" style="display:none" onchange="importVoicePack(this)" aria-label="导入语音包"></label></div>'
  +'<div class="sys-voice-list">'
  +voiceRowHtml("meadow",voiceCustomName("meadow",VOICE_TYPES.meadow.name),mCat,
    (voiceCustomName("meadow",VOICE_TYPES.meadow.name)+" 客服小助手 "+mCat).toLowerCase(),
    !(v.systemVoiceURI||v.systemVoiceName),"previewMeadowVoice()","selectMeadowVoice()");
 if(!window.speechSynthesis)h+='<div class="muted">此设备没有系统语音</div>';
 else if(!vs.length)h+='<div class="muted">正在读取电脑语音…</div>';
 else h+=vs.map(function(x){var k=systemVoiceKey(x),cat=voiceCustomCat(k,systemVoiceDefaultCat(x));
   var ek=encodeURIComponent(k);
   return voiceRowHtml(k,systemVoiceLabel(x),cat,
    ((x.name||"")+" "+voiceCustomName(k,"")+" "+cat+" "+(x.lang||"")+" "+voiceLangName(x.lang)).toLowerCase(),
    (v.systemVoiceURI||v.systemVoiceName)&&savedSystemVoiceKey(v)===k,
    "previewSystemVoice('"+ek+"')","selectSystemVoiceKey('"+ek+"')")}).join("");
 return h+"</div></div>"}
function refreshSystemVoicePickers(){
 ["vc","av"].forEach(function(prefix){var box=document.getElementById(prefix+"-sys-voice");
  if(box)box.outerHTML=systemVoicePickerHtml(prefix)});
 var now=document.getElementById("voiceNow");if(now)now.textContent=voiceNowText()}
window.filterSystemVoiceRows=function(prefix,q){q=String(q||"").trim().toLowerCase();
 var box=document.getElementById(prefix+"-sys-voice");if(!box)return;
 box.querySelectorAll("[data-voice-row]").forEach(function(r){
  r.style.display=(!q||(r.getAttribute("data-search")||"").indexOf(q)>=0)?"":"none"})};
window.filterSystemVoiceCat=function(prefix,cat){
 var box=document.getElementById(prefix+"-sys-voice");if(!box)return;
 box.querySelectorAll("[data-voice-row]").forEach(function(r){
  r.style.display=(cat==="全部"||r.getAttribute("data-cat")===cat)?"":"none"})};
window.updateVoiceCustom=function(ek,field,value){
 var key=ek;try{key=decodeURIComponent(ek)}catch(e){}
 var v=ensureVoiceCfg(),val=String(value||"").trim();
 if(field==="name"){if(val)v.customNames[key]=val;else delete v.customNames[key]}
 else{if(val)v.customCats[key]=val;else delete v.customCats[key]}
 save();refreshSystemVoicePickers();toast("语音已保存")};
window.toggleVoiceExport=function(box){
 var key=box.getAttribute("data-voice-export")||"";
 try{key=decodeURIComponent(key)}catch(e){}
 var keys=voiceExportKeys(),i=keys.indexOf(key);
 if(box.checked&&i<0)keys.push(key);
 if(!box.checked&&i>=0)keys.splice(i,1);save()};
window.selectVoiceExportAll=function(prefix,on){
 var box=document.getElementById(prefix+"-sys-voice");
 if(box)box.querySelectorAll("[data-voice-export]").forEach(function(cb){
  if(cb.checked!==on){cb.checked=on;window.toggleVoiceExport(cb)}});
 document.querySelectorAll("[data-voice-export-rec]").forEach(function(cb){
  if(cb.checked!==on){cb.checked=on;window.toggleVoiceExport(cb)}});
 toast(on?"已全选导出":"已全不选")};
window.selectVoiceExportForeign=function(prefix){
 var box=document.getElementById(prefix+"-sys-voice");if(!box)return;
 box.querySelectorAll("[data-voice-row]").forEach(function(r){
  var cb=r.querySelector("[data-voice-export]");if(!cb)return;
  var on=r.getAttribute("data-cat")==="外国语音";
  if(cb.checked!==on){cb.checked=on;window.toggleVoiceExport(cb)}});
 toast("已只选外国语音")};
function findSystemVoiceByEk(ek){var key=ek;try{key=decodeURIComponent(ek)}catch(e){}
 return sortedSystemVoices().filter(function(x){return systemVoiceKey(x)===key})[0]||null}
function setSystemVoice(x){var v=ensureVoiceCfg();
 v.systemVoiceURI=x.voiceURI||"";v.systemVoiceName=x.name||"";v.systemVoiceLang=x.lang||"";
 v.lang=x.lang||v.lang}
window.selectSystemVoiceKey=function(ek){var x=findSystemVoiceByEk(ek);
 if(!x){toast("这把语音本机暂未找到");return}
 setSystemVoice(x);save();refreshSystemVoicePickers();
 speak(systemVoicePreviewText(x),true);toast("语音："+systemVoiceLabel(x))};
window.previewSystemVoice=function(ek){var x=findSystemVoiceByEk(ek);if(!x)return;
 var v=ensureVoiceCfg(),sv={u:v.systemVoiceURI,n:v.systemVoiceName,l:v.systemVoiceLang,lang:v.lang};
 setSystemVoice(x);speak(systemVoicePreviewText(x),true);
 v.systemVoiceURI=sv.u;v.systemVoiceName=sv.n;v.systemVoiceLang=sv.l;v.lang=sv.lang};
function clearSystemVoiceSel(){var v=ensureVoiceCfg();
 v.systemVoiceURI="";v.systemVoiceName="";v.systemVoiceLang="";v.lang="zh-CN";v.type="meadow"}
window.selectMeadowVoice=function(){clearSystemVoiceSel();save();refreshSystemVoicePickers();
 speak(voicePreviewText(),true);
 toast("语音："+voiceCustomName("meadow",VOICE_TYPES.meadow.name))};
window.previewMeadowVoice=function(){var v=ensureVoiceCfg(),
 sv={u:v.systemVoiceURI,n:v.systemVoiceName,l:v.systemVoiceLang,lang:v.lang};
 clearSystemVoiceSel();speak("您好呀，欢迎光临。我是您的小助手，祝您生意兴隆哦。",true);
 v.systemVoiceURI=sv.u;v.systemVoiceName=sv.n;v.systemVoiceLang=sv.l;v.lang=sv.lang};
function systemVoicePreviewText(x){
 var lang=String((x&&x.lang)||"").toLowerCase().split("-")[0];
 var samples={zh:"您好，欢迎光临，祝您生意兴隆。",
  en:"Hello, welcome. Thank you for coming.",
  ja:"こんにちは。いらっしゃいませ。ありがとうございます。",
  ko:"안녕하세요. 어서 오세요. 감사합니다.",
  fr:"Bonjour, bienvenue. Merci beaucoup.",de:"Hallo, herzlich willkommen. Vielen Dank.",
  es:"Hola, bienvenido. Muchas gracias.",pt:"Olá, bem-vindo. Muito obrigado.",
  it:"Ciao, benvenuto. Grazie mille.",ru:"Здравствуйте, добро пожаловать. Спасибо.",
  ar:"مرحباً، أهلاً وسهلاً. شكراً لكم.",hi:"नमस्ते, आपका स्वागत है। धन्यवाद।",
  th:"สวัสดี ยินดีต้อนรับ ขอบคุณค่ะ",vi:"Xin chào, chào mừng quý khách. Cảm ơn bạn.",
  id:"Halo, selamat datang. Terima kasih.",nl:"Hallo, welkom. Hartelijk dank.",
  pl:"Dzień dobry, witamy. Dziękujemy.",tr:"Merhaba, hoş geldiniz. Teşekkür ederiz."};
 return samples[lang]||samples.en}
function voiceDownload(name,blob){var a=document.createElement("a");
 a.href=URL.createObjectURL(blob);a.download=name;
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(function(){try{URL.revokeObjectURL(a.href)}catch(e){}},2000)}
function __fsc102263(__fsL102260){
if(__fsL102260.key==="meadow"){__fsL102260.__up.voices.push({key:"meadow",kind:"preset",
   customName:voiceCustomName("meadow",""),category:voiceCustomCat("meadow","客服小助手"),
   name:VOICE_TYPES.meadow.name,voiceURI:"",lang:"zh-CN"});return {__r:1,v:undefined};}
if(__fsL102260.key.indexOf("rec:")===0){
   __fsL102260.rec=(voiceRecordings().filter(function(r){return r.id===__fsL102260.key.slice(4)})[0]);
   if(__fsL102260.rec)__fsL102260.__up.recordings.push({id:__fsL102260.rec.id,name:__fsL102260.rec.name,cat:__fsL102260.rec.cat,
    category:voiceRecordCatName(__fsL102260.rec.cat),trigger:__fsL102260.rec.trigger||"",data:__fsL102260.rec.data,
    size:__fsL102260.rec.size||0,duration:__fsL102260.rec.duration||0,pitchHz:__fsL102260.rec.pitchHz||0,
    enabled:__fsL102260.rec.enabled!==false});return {__r:1,v:undefined};}
__fsL102260.x=(__fsL102260.__up.vs.filter(function(y){return systemVoiceKey(y)===__fsL102260.key})[0]);
}
function __fsc102264(__fsL102260){
if(__fsL102260.x)__fsL102260.__up.voices.push({key:__fsL102260.key,kind:"system",customName:voiceCustomName(__fsL102260.key,""),
   category:voiceCustomCat(__fsL102260.key,systemVoiceDefaultCat(__fsL102260.x)),name:__fsL102260.x.name||"",
   voiceURI:__fsL102260.x.voiceURI||"",lang:__fsL102260.x.lang||"",localService:!!__fsL102260.x.localService});
  else{__fsL102260.parts=(__fsL102260.key.split("\u0001"));
   __fsL102260.__up.voices.push({key:__fsL102260.key,kind:"system",customName:voiceCustomName(__fsL102260.key,""),
    category:voiceCustomCat(__fsL102260.key,"外国语音"),name:__fsL102260.parts[1]||"",
    voiceURI:__fsL102260.parts[0]||"",lang:__fsL102260.parts[2]||"",localService:false})}
}
function __fsd102262(Lup,__this,__args,key){var __fsL102260={__up:Lup,__this:__this,__args:__args};__fsL102260.key=key;var __hs=[__fsc102263,__fsc102264];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102260);if(__o&&__o.__r)return __o.v}}
function __fsp102261(__fsL102260){return (function (key){return __fsd102262(__fsL102260,this,arguments,key)})}
function __fsc102265(__fsL102260){
__fsL102260.keys=(voiceExportKeys().slice());
if(!__fsL102260.keys.length){toast("先勾选要导出的语音");return {__r:1,v:undefined};}
__fsL102260.vs=(sortedSystemVoices());__fsL102260.voices=([]);__fsL102260.recordings=([]);
void((__fsL102260.keys).forEach(__fsp102261(__fsL102260)));
__fsL102260.pack=({app:"点石成金",kind:"voice-pack",version:1,
  exportedAt:new Date().toISOString(),voices:__fsL102260.voices,recordings:__fsL102260.recordings});
voiceDownload("点食成金语音包.json",
  new Blob([JSON.stringify(__fsL102260.pack,null,2)],{type:"application/json"}));
toast("已导出 "+(__fsL102260.voices.length+__fsL102260.recordings.length)+" 个语音")
}
window.exportSelectedVoices=function (){var __fsL102260={__this:this,__args:arguments};var __hs=[__fsc102265];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102260);if(__o&&__o.__r)return __o.v}};
window.exportVoiceRecording=function(id){
 var rec=voiceRecordings().filter(function(r){return r.id===id})[0];
 if(!rec||!rec.data){toast("这条录音没有音频");return}
 var mime=(String(rec.data).match(/^data:([^;,]+)/)||[])[1]||"audio/webm";
 var ext={"audio/webm":"webm","audio/mp4":"m4a","audio/ogg":"ogg",
  "audio/mpeg":"mp3","audio/wav":"wav","audio/x-wav":"wav"}[mime]||"webm";
 var a=document.createElement("a");a.href=rec.data;
 a.download=(rec.name||"录音")+"."+ext;
 document.body.appendChild(a);a.click();a.remove();
 toast("已导出录音："+rec.name)};
function __fsc102269(__fsL102266){
__fsL102266.pack=(JSON.parse(String(__fsL102266.__up.fr.result||"")));
if(!__fsL102266.pack||__fsL102266.pack.kind!=="voice-pack")throw new Error("bad");
__fsL102266.v=(ensureVoiceCfg());__fsL102266.n=(0);
(__fsL102266.pack.voices||[]).forEach(function(x){if(!x||!x.key)return;
    if(x.customName)__fsL102266.v.customNames[x.key]=x.customName;
    if(x.category)__fsL102266.v.customCats[x.key]=x.category;__fsL102266.n++});
}
function __fsc102270(__fsL102266){
(__fsL102266.pack.recordings||[]).forEach(function(r){if(!r||!r.data)return;
    var exists=voiceRecordings().some(function(y){return y.id===r.id});
    voiceRecordings().unshift({id:exists?uid("vr"):(r.id||uid("vr")),
     name:r.name||"录音",cat:r.cat||"custom",trigger:r.trigger||"",data:r.data,
     size:r.size||0,duration:r.duration||0,enabled:r.enabled!==false,
     pitchHz:r.pitchHz||0,createdAt:Date.now()});__fsL102266.n++});
save();
refreshSystemVoicePickers();
if(document.getElementById("voicePanel"))aiServiceModal();else render();
toast("已导入 "+__fsL102266.n+" 个语音");
}
function __fsc102273(__fsL102266){
toast("语音包文件不对")
}
function __fsc102275(__fsL102266){
try{var __fso102271=__fsc102269(__fsL102266);if(!__fso102271)__fso102271=__fsc102270(__fsL102266);if(__fso102271&&(__fso102271.__r||__fso102271.__b||__fso102271.__c))return __fso102271;}catch(__fse102272){__fsL102266.e=__fse102272;var __fso102274=__fsc102273(__fsL102266);if(__fso102274&&(__fso102274.__r||__fso102274.__b||__fso102274.__c))return __fso102274;}
__fsL102266.__up.input.value=""
}
function __fsd102268(Lup,__this,__args){var __fsL102266={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc102275];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102266);if(__o&&__o.__r)return __o.v}}
function __fsp102267(__fsL102266){return (function (){return __fsd102268(__fsL102266,this,arguments)})}
function __fsc102276(__fsL102266){
__fsL102266.file=(__fsL102266.input.files&&__fsL102266.input.files[0]);
if(!__fsL102266.file)return {__r:1,v:undefined};
__fsL102266.fr=(new FileReader());
void((__fsL102266.fr.onload = __fsp102267(__fsL102266)));
__fsL102266.fr.onerror=function(){toast("语音包读取失败");__fsL102266.input.value=""};
__fsL102266.fr.readAsText(__fsL102266.file)
}
window.importVoicePack=function (input){var __fsL102266={__this:this,__args:arguments};__fsL102266.input=input;var __hs=[__fsc102276];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102266);if(__o&&__o.__r)return __o.v}};
var VOICE_RECORD_CATS=[["welcome","欢迎"],["pay","收款"],["scan","扫码下单"],
 ["waiter","呼叫服务员"],["call","叫号"],["reserve","预订"],["stock","库存"],
 ["print","打印故障"],["custom","自定义"]];
function voiceRecordCatName(cat){
 var hit=VOICE_RECORD_CATS.filter(function(c){return c[0]===cat})[0];
 return hit?hit[1]:"自定义"}
function voiceRecordings(){
 var v=ensureVoiceCfg();
 if(!Array.isArray(v.recordings))v.recordings=[];
 return v.recordings}
function activeVoiceRecording(){
 var v=ensureVoiceCfg(),list=voiceRecordings();
 return list.filter(function(r){return r.id===v.activeRecordingId&&r.data})[0]||null}
function voiceRecordingPitchMul(rec){
 if(!rec||!rec.pitchHz)return 1;
 return Math.min(1.4,Math.max(0.7,rec.pitchHz/200))}
function voiceRecordingMeta(rec){
 var parts=[voiceRecordCatName(rec.cat)];
 if(rec.duration)parts.push(Math.round(rec.duration)+"秒");
 if(rec.size)parts.push(Math.max(1,Math.round(rec.size/1024))+"KB");
 if(rec.pitchHz)parts.push("音高 "+Math.round(rec.pitchHz)+"Hz");
 return parts.join(" · ")}
function voiceRecordingHtml(prefix){
 var v=ensureVoiceCfg(),list=voiceRecordings();
 var recording=window._voiceRecordingPrefix===prefix;
 return '<div class="voice-record"><div class="voice-record-head"><b>录音 · 上传语音</b>'
  +'<span class="voice-rec-status" data-voice-rec-status="'+prefix+'">'
  +(recording?"录音中 0:00 / 1:00":"")+'</span></div>'
  +'<div class="cols"><label class="f"><span>名称</span><input id="'+prefix+'-rec-name" placeholder="录音名称" aria-label="录音名称"></label>'
  +'<label class="f"><span>用途</span><select id="'+prefix+'-rec-cat" aria-label="录音用途">'
  +VOICE_RECORD_CATS.map(function(c){
     return '<option value="'+c[0]+'">'+c[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>触发句</span><input id="'+prefix+'-rec-trigger" placeholder="自定义时填，如：欢迎光临" aria-label="录音触发句"></label></div>'
  +'<div class="row">'
  +(recording
    ?'<button class="btn danger big" data-act="voice-rec-stop">停止录制</button>'
    :'<button class="btn pri big" data-act="voice-rec-start" data-prefix="'+prefix+'">开始录音</button>')
  +'<label class="btn teal big">上传语音<input type="file" accept="audio/*" style="display:none" data-voice-upload="'+prefix+'" onchange="voiceRecordingUpload(this)" aria-label="上传语音"></label>'
  +'</div>'
  +(list.length?'<div class="voice-record-list">'+list.map(function(rec){
     var active=v.activeRecordingId===rec.id;
     return '<div class="voice-record-item'+(active?" active":"")+'">'
      +'<input value="'+esc(rec.name||"录音")+'" aria-label="录音名称" onchange="updateVoiceRecording(\''+rec.id+'\',\'name\',this.value)">'
      +'<select aria-label="录音用途" onchange="updateVoiceRecording(\''+rec.id+'\',\'cat\',this.value)">'
      +VOICE_RECORD_CATS.map(function(c){
         return '<option value="'+c[0]+'"'+(rec.cat===c[0]?" selected":"")+">"+c[1]+"</option>"}).join("")
      +'</select>'
      +'<input value="'+esc(rec.trigger||"")+'" placeholder="触发句" aria-label="录音触发句" onchange="updateVoiceRecording(\''+rec.id+'\',\'trigger\',this.value)">'
      +'<div class="voice-record-actions"><span class="muted">'+esc(voiceRecordingMeta(rec))+'</span>'
      +'<label class="switch"><input type="checkbox" '+(rec.enabled===false?"":"checked")
      +' onchange="updateVoiceRecording(\''+rec.id+'\',\'enabled\',this.checked)">使用</label>'
      +'<button class="btn" data-act="voice-rec-play" data-id="'+rec.id+'">播放</button>'
      +'<button class="btn'+(active?" pri":"")+'" data-act="voice-rec-active" data-id="'+rec.id+'">'
      +(active?"小助手音色":"设为小助手音色")+'</button>'
      +'<label class="switch"><input type="checkbox" data-voice-export-rec data-voice-export="rec:'+rec.id+'"'
      +(voiceExportKeys().indexOf("rec:"+rec.id)>=0?" checked":"")
      +' onchange="toggleVoiceExport(this)">导出</label>'
      +'<button class="btn" onclick="exportVoiceRecording(\''+escJs(rec.id)+'\')">导出录音</button>'
      +'<button class="btn danger" data-act="voice-rec-del" data-id="'+rec.id+'">删除</button>'
      +'</div></div>'}).join("")+"</div>":"")
  +'</div>'}
function refreshVoiceRecordingUi(prefix){
 if(prefix==="av"&&document.getElementById("voicePanel"))aiServiceModal();
 else render();
 var meta=window._voiceRecMeta;
 if(meta&&window._voiceRecordingPrefix===prefix){
  var n=document.getElementById(prefix+"-rec-name"),
      c=document.getElementById(prefix+"-rec-cat"),
      t=document.getElementById(prefix+"-rec-trigger");
  if(n)n.value=meta.name||"";
  if(c)c.value=meta.cat||"welcome";
  if(t)t.value=meta.trigger||""}}
function voiceRecordingFormMeta(prefix,fallbackName){
 var n=document.getElementById(prefix+"-rec-name"),
     c=document.getElementById(prefix+"-rec-cat"),
     t=document.getElementById(prefix+"-rec-trigger");
 return{name:((n&&n.value.trim())||fallbackName||"录音"),
  cat:(c&&c.value)||"welcome",trigger:(t&&t.value.trim())||""}}
function __fsc102278(__fsL102277){
__fsL102277.AC=(window.AudioContext||window.webkitAudioContext);
if(!__fsL102277.AC){__fsL102277.done(0);return {__r:1,v:undefined};}
}
function __fsc102279(__fsL102277){
fetch(__fsL102277.dataUrl).then(function(r){return r.arrayBuffer()}).then(function(buf){
   var ctx=new __fsL102277.AC();
   return ctx.decodeAudioData(buf).then(function(audio){
    var ch=audio.getChannelData(0),sr=audio.sampleRate;
    var frame=Math.floor(sr*0.04),hop=Math.floor(sr*0.02),vals=[];
    for(__fsL102277.start=(0);__fsL102277.start+frame<ch.length&&vals.length<160;__fsL102277.start+=hop){
     var energy=0;
     for(__fsL102277.i=(0);__fsL102277.i<frame;__fsL102277.i++)energy+=ch[__fsL102277.start+__fsL102277.i]*ch[__fsL102277.start+__fsL102277.i];
     if(Math.sqrt(energy/frame)<0.012)continue;
     var minLag=Math.floor(sr/400),maxLag=Math.floor(sr/70),bestLag=0,best=0;
     for(__fsL102277.lag=(minLag);__fsL102277.lag<=maxLag;__fsL102277.lag++){
      var corr=0;
      for(__fsL102277.j=(0);__fsL102277.j<frame-__fsL102277.lag;__fsL102277.j+=2)corr+=ch[__fsL102277.start+__fsL102277.j]*ch[__fsL102277.start+__fsL102277.j+__fsL102277.lag];
      if(corr>best){best=corr;bestLag=__fsL102277.lag}}
     if(bestLag&&best>energy*0.28)vals.push(sr/bestLag)}
    try{ctx.close()}catch(e){}
    if(!vals.length){__fsL102277.done(0);return}
    vals.sort(function(a,b){return a-b});
    __fsL102277.done(vals[Math.floor(vals.length/2)])});
  }).catch(function(){__fsL102277.done(0)});
}
function __fsc102282(__fsL102277){
__fsL102277.done(0)
}
function __fsc102284(__fsL102277){
try{var __fso102280=__fsc102278(__fsL102277);if(!__fso102280)__fso102280=__fsc102279(__fsL102277);if(__fso102280&&(__fso102280.__r||__fso102280.__b||__fso102280.__c))return __fso102280;}catch(__fse102281){__fsL102277.e=__fse102281;var __fso102283=__fsc102282(__fsL102277);if(__fso102283&&(__fso102283.__r||__fso102283.__b||__fso102283.__c))return __fso102283;}
}
function analyzeVoicePitch(dataUrl,done){var __fsL102277={__this:this,__args:arguments};__fsL102277.dataUrl=dataUrl;__fsL102277.done=done;var __hs=[__fsc102284];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102277);if(__o&&__o.__r)return __o.v}}
function addVoiceRecording(meta,data,size,duration,prefix){
 if(!data){toast("没有录到声音");return false}
 if(data.length>2200000){toast("录音太大了，录短一点或选 1.5MB 以内的音频");return false}
 var list=voiceRecordings();
 var total=list.reduce(function(a,r){return a+String(r.data||"").length},0);
 if(total+data.length>10000000){toast("录音已存满，先删掉不用的录音");return false}
 var rec={id:uid("vr"),name:meta.name||"录音",cat:meta.cat||"welcome",
  trigger:meta.trigger||"",data:data,size:size||Math.round(data.length*0.75),
  duration:duration||0,enabled:true,pitchHz:0,createdAt:Date.now()};
 list.unshift(rec);
 var v=ensureVoiceCfg();v.activeRecordingId=rec.id;
 save();refreshVoiceRecordingUi(prefix);
 toast("已保存并设为小助手音色："+rec.name);
 playVoiceRecording(rec);
 analyzeVoicePitch(data,function(hz){
  if(hz){rec.pitchHz=Math.round(hz);save();refreshVoiceRecordingUi(prefix)}});
 return true}
window.updateVoiceRecording=function(id,field,value){
 var rec=voiceRecordings().filter(function(r){return r.id===id})[0];
 if(!rec)return;
 if(field==="name")rec.name=String(value||"").trim()||"录音";
 else if(field==="cat")rec.cat=value||"custom";
 else if(field==="trigger")rec.trigger=String(value||"").trim();
 else if(field==="enabled")rec.enabled=!!value;
 save();toast("录音已保存")};
window.voiceRecordingUpload=function(input){
 var prefix=input.getAttribute("data-voice-upload")||"vc";
 var file=input.files&&input.files[0];
 if(!file)return;
 if(file.size>1500000){toast("音频太大了，选 1.5MB 以内的");input.value="";return}
 var meta=voiceRecordingFormMeta(prefix,file.name.replace(/\.[^.]+$/,""));
 var url=URL.createObjectURL(file),probe=new Audio(url),duration=0,done=false;
 function finish(){
  if(done)return;done=true;
  try{URL.revokeObjectURL(url)}catch(e){}
  var fr=new FileReader();
  fr.onload=function(){addVoiceRecording(meta,fr.result,file.size,duration,prefix)};
  fr.onerror=function(){toast("上传语音读取失败")};
  fr.readAsDataURL(file)}
 probe.onloadedmetadata=function(){
  duration=isFinite(probe.duration)?probe.duration:0;finish()};
 probe.onerror=finish;
 setTimeout(finish,1200)};
function startVoiceRecording(prefix){
 if(window._voiceRecorder){toast("正在录音，先停止录制");return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
  ||typeof MediaRecorder==="undefined"){
  toast("这台设备不支持录音，可上传语音");return}
 var meta=voiceRecordingFormMeta(prefix,"录音 "+nowT());
 navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
  var mime=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"]
   .filter(function(m){return !MediaRecorder.isTypeSupported||MediaRecorder.isTypeSupported(m)})[0];
  var rec;
  try{rec=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream)}
  catch(e){rec=new MediaRecorder(stream)}
  var chunks=[],started=Date.now();
  window._voiceRecorder=rec;window._voiceRecStream=stream;
  window._voiceRecordingPrefix=prefix;window._voiceRecMeta=meta;
  rec.ondataavailable=function(ev){if(ev.data&&ev.data.size)chunks.push(ev.data)};
  rec.onstop=function(){
   clearInterval(window._voiceRecTimer);window._voiceRecTimer=null;
   stream.getTracks().forEach(function(tr){tr.stop()});
   window._voiceRecorder=null;window._voiceRecStream=null;
   window._voiceRecordingPrefix="";
   var blob=new Blob(chunks,{type:rec.mimeType||"audio/webm"});
   var duration=Math.max(1,Math.round((Date.now()-started)/1000));
   if(blob.size>1500000){
    refreshVoiceRecordingUi(prefix);toast("录得太长了，录短一点");return}
   var fr=new FileReader();
   fr.onload=function(){addVoiceRecording(meta,fr.result,blob.size,duration,prefix)};
   fr.onerror=function(){refreshVoiceRecordingUi(prefix);toast("录音保存失败")};
   fr.readAsDataURL(blob)};
  rec.start();
  refreshVoiceRecordingUi(prefix);
  toast("正在录音，说完点停止录制");
  window._voiceRecTimer=setInterval(function(){
   var sec=Math.floor((Date.now()-started)/1000);
   document.querySelectorAll("[data-voice-rec-status]").forEach(function(el){
    el.textContent="录音中 0:"+String(sec).padStart(2,"0")+" / 1:00"});
   if(sec>=60)stopVoiceRecording()},500);
 }).catch(function(){toast("没拿到麦克风权限，允许后重试")})}
function stopVoiceRecording(){
 if(window._voiceRecorder&&window._voiceRecorder.state!=="inactive")
  window._voiceRecorder.stop()}
function playVoiceRecording(rec,onError){
 if(!rec||!rec.data){if(onError)onError();return false}
 try{
  var v=ensureVoiceCfg(),au=new Audio(rec.data);
  au.volume=Math.min(1,Math.max(0,v.volume==null?1:v.volume));
  _humanAudio=au;
  var p=au.play();
  if(p&&p.catch)p.catch(function(){if(onError)onError()});
  return true;
 }catch(e){if(onError)onError();return false}}
function findVoiceRecording(kind,text){
 var list=voiceRecordings().filter(function(r){
  return r.enabled!==false&&r.data});
 var byTrigger=list.filter(function(r){
  return r.trigger&&text.indexOf(r.trigger)>=0})[0];
 if(byTrigger)return byTrigger;
 var cat=kind==="order"?"scan":kind;
 if(cat){
  var byCat=list.filter(function(r){return r.cat===cat})[0];
  if(byCat)return byCat}
 if(text===voicePreviewText())
  return list.filter(function(r){return r.cat==="welcome"})[0]||null;
 return null}
var VOICE_FEMALE_NAMES=["Xiaoxiao","Xiaoyi","Xiaohan","Xiaomeng","Xiaomo","Xiaorui","Xiaoshuang","Xiaoxuan","Xiaoyan","Xiaoyou","Xiaozhen","Huihui","Yaoyao","Tingting","Mei-Jia","Hanhan","Sin-ji","Tracy","晓","慧慧","瑶瑶","婷婷","美佳","善怡"];
var VOICE_MALE_NAMES=["Yunyang","Yunxi","Yunjian","Yunfeng","Yunhao","Yunxia","Kangkang","云扬","云希","云健","云枫","康康","Danny"];
function __fsc102286(__fsL102285){
__fsL102285.v=(S.settings.voice||(S.settings.voice={}));
if(__fsL102285.v.on===undefined)__fsL102285.v.on=true;
if(__fsL102285.v.volume===undefined)__fsL102285.v.volume=1;
if(__fsL102285.v.rate===undefined)__fsL102285.v.rate=0.92;
if(__fsL102285.v.pitch===undefined)__fsL102285.v.pitch=1;
if(!VOICE_TYPES[__fsL102285.v.type])__fsL102285.v.type="meadow";
if(!__fsL102285.v.lang)__fsL102285.v.lang="zh-CN";
if(__fsL102285.v.systemVoiceURI===undefined)__fsL102285.v.systemVoiceURI="";
if(__fsL102285.v.systemVoiceName===undefined)__fsL102285.v.systemVoiceName="";
if(__fsL102285.v.systemVoiceLang===undefined)__fsL102285.v.systemVoiceLang="";
if(!__fsL102285.v.customNames||typeof __fsL102285.v.customNames!=="object")__fsL102285.v.customNames={};
}
function __fsc102287(__fsL102285){
if(!__fsL102285.v.customCats||typeof __fsL102285.v.customCats!=="object")__fsL102285.v.customCats={};
if(!Array.isArray(__fsL102285.v.exportKeys))__fsL102285.v.exportKeys=[];
if(!Array.isArray(__fsL102285.v.recordings))__fsL102285.v.recordings=[];
if(__fsL102285.v.activeRecordingId===undefined)__fsL102285.v.activeRecordingId="";
if(!__fsL102285.v.events)__fsL102285.v.events={pay:true,scan:true,waiter:true,call:true,reserve:true,stock:true,print:true};
return {__r:1,v:(__fsL102285.v)};
}
function ensureVoiceCfg(){var __fsL102285={__this:this,__args:arguments};var __hs=[__fsc102286,__fsc102287];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102285);if(__o&&__o.__r)return __o.v}}
function voiceTypeName(k){return (VOICE_TYPES[k]||VOICE_TYPES.meadow).name}
function __fsc102289(__fsL102288){
__fsL102288.name=((__fsL102288.x.name||"")+" "+(__fsL102288.x.voiceURI||""));__fsL102288.lang=((__fsL102288.x.lang||"").toLowerCase());__fsL102288.want=(__fsL102288.wantLang.toLowerCase());__fsL102288.sc=(0);
if(__fsL102288.lang===__fsL102288.want)__fsL102288.sc+=120;else if(__fsL102288.lang.indexOf(__fsL102288.want.slice(0,2))===0)__fsL102288.sc+=70;else __fsL102288.sc-=60;
for(__fsL102288.i=(0);__fsL102288.i<__fsL102288.vt.prefer.length;__fsL102288.i++)if(__fsL102288.name.indexOf(__fsL102288.vt.prefer[__fsL102288.i])>=0){__fsL102288.sc+=110-__fsL102288.i*14;break}
if(/natural|neural/i.test(__fsL102288.name))__fsL102288.sc+=70;
if(/online/i.test(__fsL102288.name))__fsL102288.sc+=30;
if(/microsoft/i.test(__fsL102288.name))__fsL102288.sc+=15;
if(/premium|enhanced/i.test(__fsL102288.name))__fsL102288.sc+=10;
__fsL102288.isF=(VOICE_FEMALE_NAMES.some(function(k){return __fsL102288.name.indexOf(k)>=0})||/female|woman|女/i.test(__fsL102288.name));
}
function __fsc102290(__fsL102288){
__fsL102288.isM=(VOICE_MALE_NAMES.some(function(k){return __fsL102288.name.indexOf(k)>=0})||/\bmale\b|man|男/i.test(__fsL102288.name));
if(__fsL102288.vt.gender==="f"){if(__fsL102288.isF)__fsL102288.sc+=45;if(__fsL102288.isM)__fsL102288.sc-=120}
 else{if(__fsL102288.isM)__fsL102288.sc+=45;if(__fsL102288.isF)__fsL102288.sc-=120}
if(__fsL102288.x.localService)__fsL102288.sc+=4;
return {__r:1,v:(__fsL102288.sc)};
}
function voiceScore(x,vt,wantLang){var __fsL102288={__this:this,__args:arguments};__fsL102288.x=x;__fsL102288.vt=vt;__fsL102288.wantLang=wantLang;var __hs=[__fsc102289,__fsc102290];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102288);if(__o&&__o.__r)return __o.v}}
function pickVoice(typeKey){
 try{if(!typeKey){var exact=selectedSystemVoice();if(exact)return exact}
  var vs=speechSynthesis.getVoices()||[];if(!vs.length)return null;
  var v=ensureVoiceCfg(),vt=VOICE_TYPES[typeKey||v.type]||VOICE_TYPES.meadow;
  var wantLang=vt.lang||v.lang,best=null,bestSc=-1e9;
  vs.forEach(function(x){var sc=voiceScore(x,vt,wantLang);
   if(sc>bestSc){bestSc=sc;best=x}});
  return best}catch(e){return null}}
function voiceNowText(){
 var v=ensureVoiceCfg(),rec=activeVoiceRecording(),exact=selectedSystemVoice();
 var base=(v.systemVoiceURI||v.systemVoiceName)
  ?(exact?systemVoiceLabel(exact):((v.systemVoiceName||"已选语音")+" · 本机暂未找到"))
  :voiceCustomName("meadow",VOICE_TYPES.meadow.name);
 return "当前嗓音："+base+(rec?(" · "+rec.name+(rec.pitchHz?(" · 音高 "+Math.round(rec.pitchHz)+"Hz"):"")):"")
  +" · 音量 "+Math.round((v.volume==null?1:v.volume)*100)+"%";
}
var _speakToken=0,_humanAudio=null;
function speakStop(){
 window._speakingKind="";
 window._catTalkUntil=0;
 _speakToken++;
 try{speechSynthesis.cancel()}catch(e){}
 if(_humanAudio){try{_humanAudio.pause()}catch(e){}_humanAudio=null}}
