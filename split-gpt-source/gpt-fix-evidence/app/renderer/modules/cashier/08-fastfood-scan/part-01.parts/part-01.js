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
