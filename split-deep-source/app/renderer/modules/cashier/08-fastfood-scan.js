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
function vFast(){
 ensureCoffeeMenu();
 var _cc=["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"];
 var cats=bizModeName()==="咖啡"?_cc.filter(function(c){return S.cats.indexOf(c)>=0}).concat(
  S.cats.filter(function(c){return _cc.indexOf(c)<0})):S.cats.slice();
 if(!fastCat)fastCat="全部";
 if(cats.indexOf("全部")<0){var _fai=cats.indexOf("套餐");cats.splice(_fai>=0?_fai+1:cats.length,0,"全部")}
 var _ff=isFastFoodMode();
 var h=cxSosBannerHtml()+modeStripHtml()+dualOrderBarHtml("fast")+'<div class="row" style="margin-bottom:12px"><b style="font-size:16px">'+fastLabel()+'模式</b>'
  +'<span class="grow"></span>'+fastCallBtnHtml()+'<button class="voice" id="voiceBtn" data-act="voice-fast">AI语音点餐</button>'
  +'<button class="btn red" data-act="soldout-open">沽清</button>'
  +(S.settings.tempDish?'<button class="btn" data-act="temp-dish-fast">＋ 临时菜</button>':"")+"</div>";
 if(_ff){
  var _seedMissing=FAST_CATS.filter(function(c){return S.cats.indexOf(c)<0});
  h+='<div class="fast3"><div class="fast-cats">'
   +(_seedMissing.length?'<button class="seed" data-act="fast-cat-seed">套用快餐分类</button>':"")
   +cats.map(function(c){
     var cnt=c==="全部"?S.dishes.length:S.dishes.filter(function(d){return d.cat===c}).length;
     return '<button data-act="fast-cat" data-c="'+esc(c)+'" class="'+(fastCat===c?"on":"")+'"><span>'+esc(c)+(fastCat===c?" ▾":" ▸")+'</span><span class="cnt">'+cnt+"</span></button>"}).join("")
   +'</div><div class="order-main">'+dishSearchUnitHtml("fast",fastQ,'<input id="fastSearch" class="grow dish-search-big" placeholder="🔍 搜菜名 / 拼音字母 / 扫条码" value="'+esc(fastQ)+'" oninput="fastSearchInput(this.value)">','<button class="btn" data-act="fast-search">搜索</button>')
   +dishGrid(fastCat,fastQ,"add-fast",null)+"</div>";
 }else{
 h+='<div class="orderwrap"><div class="order-main">'+dishSearchUnitHtml("fast",fastQ,'<input id="fastSearch" class="grow dish-search-big" placeholder="🔍 搜菜名 / 拼音字母 / 扫条码" value="'+esc(fastQ)+'" oninput="fastSearchInput(this.value)">','<button class="btn" data-act="fast-search">搜索</button>')
  +'<div class="cats">'+cats.map(function(c){
   return '<button data-act="fast-cat" data-c="'+esc(c)+'" class="'+(fastCat===c?"on":"")+'">'+esc(c)+(fastCat===c?" ▾":" ▸")+"</button>"}).join("")+"</div>"
  +dishGrid(fastCat,fastQ,"add-fast",null)+"</div>";
 }
 h+='<div class="card cart"><h3>'+fastLabel()+'订单</h3>'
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
 h+=fastCallDrawerHtml();
 return h;
}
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
function fastScanAdd(q){
 q=String(q||"").trim();if(!q)return;
 if(!scanGuard(q))return;
 var wb=parseWeighBarcode(q);
 if(wb){var wd=wb.dish;
  if(wd.soldout){toast(wd.name+" 已沽清");return}
  if(!retailGuard(wd))return;
  fastQ="";
  if(wb.amount>0)addToOrder(S.fastCart,wd,1,"称重条码",wb.weight,
   {label:"称重条码",price:wb.amount,exactPrice:true},ctxMarketTable("fast"));
  else addToOrder(S.fastCart,wd,1,"称重条码 "+wb.grams+"克",wb.weight,null,ctxMarketTable("fast"));
  render();toast(wd.name+" "+wb.weight+"斤 已加入");
  var inp2=document.getElementById("fastSearch");if(inp2)inp2.focus();return}
 /* T491 精确优先: 条码/菜名精确命中才自动加; 模糊命中弹确认, 不误加菜 */
 var d=S.dishes.filter(function(x){return x.barcode&&String(x.barcode)===q})[0]
  ||S.dishes.filter(function(x){return x.name===q})[0];
 if(!d){
  var fuzzy=S.dishes.filter(function(x){return x.name.indexOf(q)>=0
   ||(x.barcode&&String(x.barcode).indexOf(q)>=0)}).slice(0,8);
  if(fuzzy.length&&typeof showModal==="function"){
   showModal("<h2>扫到相近菜品，确认是哪一个</h2><p class=muted>扫码内容："+esc(q.slice(0,60))
    +"，不是精确条码，不会自动加入</p>"
    +fuzzy.map(function(x){return '<button class="btn big" style="display:block;width:100%;margin:8px 0" '
     +'onclick="scanConfirmAdd(\''+esc(String(x.id).replace(/'/g,""))+'\')">'
     +esc(x.name)+" ¥"+(+x.price||0)+"</button>"}).join("")
    +'<div class="foot"><button class="btn" data-act="close">取消，不加</button></div>');
   return}
  scanUnknown(q,"扫码");return}
 if(d.soldout){toast(d.name+" 已沽清");return}
 if(!retailGuard(d))return;
 var dms=dishMarketState(d,ctxMarketTable("fast"));
 if(!dms.ok){toast(d.name+" "+dms.reason);return}
 fastQ="";
 if(d.combo)comboModal(d,"fast");else if(d.weighed)weighModal(d,"fast");
 else if(dishHasSpec(d))specModal(d,"fast");
 else{addToOrder(S.fastCart,d,1,"",0,null,ctxMarketTable("fast"));render();
  toast(d.name+" 已加入");
  var inp=document.getElementById("fastSearch");if(inp)inp.focus()}}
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
window.exportSelectedVoices=function(){
 var keys=voiceExportKeys().slice();
 if(!keys.length){toast("先勾选要导出的语音");return}
 var vs=sortedSystemVoices(),voices=[],recordings=[];
 keys.forEach(function(key){
  if(key==="meadow"){voices.push({key:"meadow",kind:"preset",
   customName:voiceCustomName("meadow",""),category:voiceCustomCat("meadow","客服小助手"),
   name:VOICE_TYPES.meadow.name,voiceURI:"",lang:"zh-CN"});return}
  if(key.indexOf("rec:")===0){
   var rec=voiceRecordings().filter(function(r){return r.id===key.slice(4)})[0];
   if(rec)recordings.push({id:rec.id,name:rec.name,cat:rec.cat,
    category:voiceRecordCatName(rec.cat),trigger:rec.trigger||"",data:rec.data,
    size:rec.size||0,duration:rec.duration||0,pitchHz:rec.pitchHz||0,
    enabled:rec.enabled!==false});return}
  var x=vs.filter(function(y){return systemVoiceKey(y)===key})[0];
  if(x)voices.push({key:key,kind:"system",customName:voiceCustomName(key,""),
   category:voiceCustomCat(key,systemVoiceDefaultCat(x)),name:x.name||"",
   voiceURI:x.voiceURI||"",lang:x.lang||"",localService:!!x.localService});
  else{var parts=key.split("\u0001");
   voices.push({key:key,kind:"system",customName:voiceCustomName(key,""),
    category:voiceCustomCat(key,"外国语音"),name:parts[1]||"",
    voiceURI:parts[0]||"",lang:parts[2]||"",localService:false})}});
 var pack={app:"点石成金",kind:"voice-pack",version:1,
  exportedAt:new Date().toISOString(),voices:voices,recordings:recordings};
 voiceDownload("点食成金语音包.json",
  new Blob([JSON.stringify(pack,null,2)],{type:"application/json"}));
 toast("已导出 "+(voices.length+recordings.length)+" 个语音")};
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
window.importVoicePack=function(input){
 var file=input.files&&input.files[0];if(!file)return;
 var fr=new FileReader();
 fr.onload=function(){try{
   var pack=JSON.parse(String(fr.result||""));
   if(!pack||pack.kind!=="voice-pack")throw new Error("bad");
   var v=ensureVoiceCfg(),n=0;
   (pack.voices||[]).forEach(function(x){if(!x||!x.key)return;
    if(x.customName)v.customNames[x.key]=x.customName;
    if(x.category)v.customCats[x.key]=x.category;n++});
   (pack.recordings||[]).forEach(function(r){if(!r||!r.data)return;
    var exists=voiceRecordings().some(function(y){return y.id===r.id});
    voiceRecordings().unshift({id:exists?uid("vr"):(r.id||uid("vr")),
     name:r.name||"录音",cat:r.cat||"custom",trigger:r.trigger||"",data:r.data,
     size:r.size||0,duration:r.duration||0,enabled:r.enabled!==false,
     pitchHz:r.pitchHz||0,createdAt:Date.now()});n++});
   save();refreshSystemVoicePickers();
   if(document.getElementById("voicePanel"))aiServiceModal();else render();
   toast("已导入 "+n+" 个语音");
  }catch(e){toast("语音包文件不对")}input.value=""};
 fr.onerror=function(){toast("语音包读取失败");input.value=""};
 fr.readAsText(file)};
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
function analyzeVoicePitch(dataUrl,done){
 try{
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){done(0);return}
  fetch(dataUrl).then(function(r){return r.arrayBuffer()}).then(function(buf){
   var ctx=new AC();
   return ctx.decodeAudioData(buf).then(function(audio){
    var ch=audio.getChannelData(0),sr=audio.sampleRate;
    var frame=Math.floor(sr*0.04),hop=Math.floor(sr*0.02),vals=[];
    for(var start=0;start+frame<ch.length&&vals.length<160;start+=hop){
     var energy=0;
     for(var i=0;i<frame;i++)energy+=ch[start+i]*ch[start+i];
     if(Math.sqrt(energy/frame)<0.012)continue;
     var minLag=Math.floor(sr/400),maxLag=Math.floor(sr/70),bestLag=0,best=0;
     for(var lag=minLag;lag<=maxLag;lag++){
      var corr=0;
      for(var j=0;j<frame-lag;j+=2)corr+=ch[start+j]*ch[start+j+lag];
      if(corr>best){best=corr;bestLag=lag}}
     if(bestLag&&best>energy*0.28)vals.push(sr/bestLag)}
    try{ctx.close()}catch(e){}
    if(!vals.length){done(0);return}
    vals.sort(function(a,b){return a-b});
    done(vals[Math.floor(vals.length/2)])});
  }).catch(function(){done(0)});
 }catch(e){done(0)}}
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
function ensureVoiceCfg(){
 var v=S.settings.voice||(S.settings.voice={});
 if(v.on===undefined)v.on=true;
 if(v.volume===undefined)v.volume=1;
 if(v.rate===undefined)v.rate=0.92;
 if(v.pitch===undefined)v.pitch=1;
 if(!VOICE_TYPES[v.type])v.type="meadow";if(!v.lang)v.lang="zh-CN";
 if(v.systemVoiceURI===undefined)v.systemVoiceURI="";
 if(v.systemVoiceName===undefined)v.systemVoiceName="";
 if(v.systemVoiceLang===undefined)v.systemVoiceLang="";
 if(!v.customNames||typeof v.customNames!=="object")v.customNames={};
 if(!v.customCats||typeof v.customCats!=="object")v.customCats={};
 if(!Array.isArray(v.exportKeys))v.exportKeys=[];
 if(!Array.isArray(v.recordings))v.recordings=[];
 if(v.activeRecordingId===undefined)v.activeRecordingId="";
 if(!v.events)v.events={pay:true,scan:true,waiter:true,call:true,reserve:true,stock:true,print:true};
 return v}
function voiceTypeName(k){return (VOICE_TYPES[k]||VOICE_TYPES.meadow).name}
function voiceScore(x,vt,wantLang){
 var name=(x.name||"")+" "+(x.voiceURI||""),lang=(x.lang||"").toLowerCase(),want=wantLang.toLowerCase(),sc=0;
 if(lang===want)sc+=120;else if(lang.indexOf(want.slice(0,2))===0)sc+=70;else sc-=60;
 for(var i=0;i<vt.prefer.length;i++)if(name.indexOf(vt.prefer[i])>=0){sc+=110-i*14;break}
 /* 微软神经嗓优先：Natural/Neural 权重最高，Online 次之 */
 if(/natural|neural/i.test(name))sc+=70;
 if(/online/i.test(name))sc+=30;
 if(/microsoft/i.test(name))sc+=15;
 if(/premium|enhanced/i.test(name))sc+=10;
 var isF=VOICE_FEMALE_NAMES.some(function(k){return name.indexOf(k)>=0})||/female|woman|女/i.test(name);
 var isM=VOICE_MALE_NAMES.some(function(k){return name.indexOf(k)>=0})||/\bmale\b|man|男/i.test(name);
 if(vt.gender==="f"){if(isF)sc+=45;if(isM)sc-=120}
 else{if(isM)sc+=45;if(isF)sc-=120}
 if(x.localService)sc+=4;
 return sc}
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
function speakBrowser(text,token){
 var v=ensureVoiceCfg();
 try{var u=new SpeechSynthesisUtterance(retailText(text));
  var vt=VOICE_TYPES.meadow,exact=selectedSystemVoice();
  u.lang=exact?(exact.lang||v.lang||"zh-CN"):"zh-CN";
  u.volume=Math.min(1,Math.max(0,v.volume==null?1:v.volume));
  u.rate=Math.min(1.6,Math.max(0.5,(v.rate||0.92)*(exact?1:vt.rateMul)));
  u.pitch=Math.min(2,Math.max(0.5,(exact?1:vt.pitch)*(v.pitch||1)*voiceRecordingPitchMul(activeVoiceRecording())));
  var voice=pickVoice();if(voice)u.voice=voice;
  speechSynthesis.speak(u)}catch(e){}}
/* 客服小助手预合成语音包（app/voice/*.mp3，共290句）：常用句优先播预合成，
   金额/桌号/号码/数量用数字原子音拼接（同一嗓音），姓名菜名等未知部分
   才拼接系统 TTS；音频缺失自动回退系统语音。 */
var VOICE_PRESET_EXACT={
 "您好呀，欢迎光临。我是您的小助手，祝您生意兴隆哦。":"welcome",
 "欢迎光临":"welcome","收款到账":"pay_received","收款成功":"pay_success",
 "结账成功":"checkout_success","扫码下单":"scan_order","新订单来了":"new_order",
 "呼叫服务员":"call_waiter","预订客人已到店":"reserve_arrived",
 "打印故障":"print_fault","补打成功":"reprint_success","库存预警":"stock_warn",
 "请及时补货":"restock","已沽清":"soldout","请取餐":"order_done",
 "餐好了，请取餐":"order_done","新会员扫码办会员成功":"member_new",
 "智能中心提醒，请查看页面上的建议":"smart_tip",
 "点餐已同步后厨":"sync_kitchen","已送单，后厨打印中":"sent_kitchen",
 "谢谢惠顾，欢迎下次光临":"thanks","开台成功":"open_table",
 "开始营业啦，祝您生意兴隆":"open_store",
 "开始营业啦祝您生意兴隆":"open_store",
 "打烊啦，今天辛苦啦":"close_store",
 "打烊啦今天辛苦啦":"close_store",
 "交班完成，辛苦啦":"shift_handover",
 "交班完成辛苦啦":"shift_handover",
 "日结完成，今天的账都对好啦":"day_close",
 "日结完成今天的账都对好啦":"day_close",
 "数据备份完成，放心啦":"backup_done",
 "数据备份完成放心啦":"backup_done",
 "备份没成功，请检查一下哦":"backup_fail",
 "备份没成功请检查一下哦":"backup_fail",
 "有新版本可以升级啦":"upgrade_ready",
 "升级完成，已经是最新版啦":"upgrade_done",
 "升级完成已经是最新版啦":"upgrade_done",
 "网络断开啦，先本地营业，数据不会丢哦":"offline",
 "网络断开啦先本地营业数据不会丢哦":"offline",
 "网络恢复啦，数据同步中":"online",
 "网络恢复啦数据同步中":"online",
 "数据同步完成":"sync_done",
 "同步没成功，稍后会自动重试":"sync_fail",
 "同步没成功稍后会自动重试":"sync_fail",
 "现金清点完成":"cash_count_done",
 "加菜成功，已同步后厨":"add_dish",
 "加菜成功已同步后厨":"add_dish",
 "菜品已加入":"dish_added",
 "退菜成功":"return_dish",
 "赠菜成功":"gift_dish",
 "催菜已发送，后厨收到啦":"urge_dish",
 "催菜已发送后厨收到啦":"urge_dish",
 "菜做好啦，请上菜":"dish_ready",
 "菜做好啦请上菜":"dish_ready",
 "菜上齐啦":"all_dishes_done",
 "转台成功":"transfer_table",
 "合台成功":"merge_table",
 "拆台成功":"split_table",
 "清台完成":"clear_table",
 "桌台已预订":"table_reserved",
 "预结单已打印":"prebill",
 "已挂单":"hold_order",
 "取单成功":"retrieve_order",
 "订单已取消":"cancel_order",
 "接单成功":"order_accepted",
 "订单超时啦，请及时处理":"order_timeout",
 "订单超时啦请及时处理":"order_timeout",
 "后厨有新订单啦":"kitchen_new_order",
 "后厨催菜啦，请加快出餐":"kitchen_urge",
 "后厨催菜啦请加快出餐":"kitchen_urge",
 "后厨单已打印":"kitchen_print_done",
 "已恢复供应":"soldout_recover",
 "已清空":"cart_cleared",
 "客人已入座":"guest_seated",
 "贵宾到店啦，请接待":"vip_arrived",
 "贵宾到店啦请接待":"vip_arrived",
 "支付没成功，请重试一下哦":"pay_fail",
 "支付没成功请重试一下哦":"pay_fail",
 "等待顾客付款":"pay_waiting",
 "付款超时啦":"pay_timeout",
 "扫码收款成功":"pay_qr_success",
 "请扫码付款":"scan_pay_please",
 "付款码不对哦，请重新扫一下":"pay_code_invalid",
 "付款码不对哦请重新扫一下":"pay_code_invalid",
 "退款成功":"refund_success",
 "退款没成功，请检查一下":"refund_fail",
 "退款没成功请检查一下":"refund_fail",
 "优惠已生效":"discount_applied",
 "优惠券核销成功":"coupon_used",
 "这张券不能用哦，请看一下原因":"coupon_invalid",
 "这张券不能用哦请看一下原因":"coupon_invalid",
 "团购券核销成功":"groupbuy_redeemed",
 "团购新订单来啦":"groupbuy_new",
 "发票开好啦":"invoice_done",
 "钱箱已打开":"cash_drawer_open",
 "分单完成":"split_bill",
 "AA结账完成":"aa_done",
 "挂账成功":"credit_success",
 "免单成功":"free_success",
 "反结账成功":"reverse_checkout",
 "账单已作废":"void_bill",
 "会员余额支付成功":"member_pay_success",
 "储值成功":"member_recharge_success",
 "积分已到账":"member_points",
 "会员升级啦，恭喜恭喜":"member_upgrade",
 "会员升级啦恭喜恭喜":"member_upgrade",
 "今天有会员过生日，别忘了送祝福哦":"member_birthday",
 "今天有会员过生日别忘了送祝福哦":"member_birthday",
 "优惠券已发放":"coupon_issued",
 "优惠券快到期啦":"coupon_expire",
 "新会员加入，欢迎欢迎":"new_member_welcome",
 "新会员加入欢迎欢迎":"new_member_welcome",
 "新活动开始啦":"activity_start",
 "活动结束啦":"activity_end",
 "外卖新订单来啦，请及时接单":"delivery_new",
 "外卖新订单来啦请及时接单":"delivery_new",
 "外卖已接单":"delivery_accepted",
 "外卖顾客催单啦":"delivery_urge",
 "外卖订单已取消":"delivery_cancel",
 "外卖退款申请来啦，请处理":"delivery_refund",
 "外卖退款申请来啦请处理":"delivery_refund",
 "外卖餐做好啦，请打包":"delivery_ready",
 "外卖餐做好啦请打包":"delivery_ready",
 "骑手已取餐":"delivery_pickup",
 "外卖订单快超时啦":"delivery_timeout",
 "骑手到店啦":"rider_arrived",
 "新预订来啦":"reserve_new",
 "预订客人快到啦，准备接待哦":"reserve_remind",
 "预订客人快到啦准备接待哦":"reserve_remind",
 "预订时间快到啦":"reserve_time_remind",
 "预订已取消":"reserve_cancel",
 "有客人取号等位啦":"wait_new",
 "等位客人等太久啦":"wait_timeout",
 "过号啦":"wait_pass",
 "座位准备好啦":"seat_ready",
 "有新客诉啦，请及时处理":"complaint_new",
 "有新客诉啦请及时处理":"complaint_new",
 "有新评价啦":"review_new",
 "有差评啦，请及时处理":"rating_bad",
 "有差评啦请及时处理":"rating_bad",
 "采购到货啦，请验收":"purchase_arrived",
 "采购到货啦请验收":"purchase_arrived",
 "盘点完成":"stock_count_done",
 "有原料快过期啦，请及时处理":"stock_expire",
 "有原料快过期啦请及时处理":"stock_expire",
 "原料用完啦，请及时补货":"stock_out",
 "原料用完啦请及时补货":"stock_out",
 "库存不足啦":"stock_low_suffix",
 "供应商付款完成":"supplier_pay",
 "打印机恢复正常啦":"printer_online",
 "打印机离线啦，请检查一下":"printer_offline",
 "打印机离线啦请检查一下":"printer_offline",
 "打印机没纸啦，请装纸":"printer_no_paper",
 "打印机没纸啦请装纸":"printer_no_paper",
 "打印机卡纸啦，请处理一下":"printer_jam",
 "打印机卡纸啦请处理一下":"printer_jam",
 "打印成功":"print_success",
 "打印队列有点忙，请稍等":"print_queue_full",
 "打印队列有点忙请稍等":"print_queue_full",
 "标签打印完成":"label_print_done",
 "电子秤连接成功":"scale_connected",
 "电子秤离线啦":"scale_offline",
 "设备离线啦，请检查一下":"device_offline",
 "设备离线啦请检查一下":"device_offline",
 "叫号完成":"caller_done",
 "我在呢，有什么可以帮您":"assistant_hello",
 "我在呢有什么可以帮您":"assistant_hello",
 "好啦，已经帮您弄好啦":"assistant_done",
 "好啦已经帮您弄好啦":"assistant_done",
 "稍等一下哦，我马上处理":"assistant_wait",
 "稍等一下哦我马上处理":"assistant_wait",
 "不好意思，我没听懂，再说一次好吗":"assistant_not_understand",
 "不好意思我没听懂再说一次好吗":"assistant_not_understand",
 "出了点小问题，请再试一次哦":"assistant_error",
 "出了点小问题请再试一次哦":"assistant_error",
 "拜拜，欢迎下次再来":"goodbye",
 "拜拜欢迎下次再来":"goodbye",
 "早上好，新的一天生意兴隆":"good_morning",
 "早上好新的一天生意兴隆":"good_morning",
 "晚安，今天辛苦啦":"good_night",
 "晚安今天辛苦啦":"good_night",
 "生日快乐，祝您天天开心":"happy_birthday",
 "生日快乐祝您天天开心":"happy_birthday",
 "恭喜恭喜":"congratulations",
 "祝您用餐愉快":"enjoy_meal",
 "谢谢等待":"thanks_wait",
 "不好意思，让您久等啦":"sorry_wait",
 "不好意思让您久等啦":"sorry_wait",
 "请稍等":"please_wait",
 "马上来啦":"coming",
 "请检查一下":"please_check",
 "请及时处理":"please_handle",
 "已完成":"suffix_done",
 "已做好":"dish_done_suffix",
 "餐好啦":"meal_ready_suffix",
 "订单好啦":"order_ready_suffix",
 "号餐好啦，请取餐":"pickup_ready_suffix",
 "号餐好啦请取餐":"pickup_ready_suffix",
 "号顾客，请入座":"seat_please_suffix",
 "号顾客请入座":"seat_please_suffix",};
var VOICE_PRESET_PHRASES=[
 ["收款到账","pay_received"],["收款成功","pay_success"],["结账成功","checkout_success"],
 ["扫码下单","scan_order"],["新订单来了","new_order"],["呼叫服务员","call_waiter"],
 ["预订客人已到店","reserve_arrived"],["打印故障","print_fault"],
 ["补打成功","reprint_success"],["库存预警","stock_warn"],["请及时补货","restock"],
 ["已沽清","soldout"],["已恢复供应","soldout_recover"],["请取餐","order_done"],
 ["点餐已同步后厨","sync_kitchen"],["已同步后厨","sync_kitchen"],
 ["手机尾号","phone_tail_prefix"],["找您","change_prefix"],["实收","received_prefix"],
 ["应收","due_prefix"],["会员余额","balance_prefix"],["当前积分","points_prefix"],
 ["只剩","only_left"],["合计","total_word"],["优惠","discount_word"],
 ["开始营业啦祝您生意兴隆","open_store"],
 ["打烊啦今天辛苦啦","close_store"],
 ["交班完成辛苦啦","shift_handover"],
 ["日结完成今天的账都对好啦","day_close"],
 ["数据备份完成放心啦","backup_done"],
 ["备份没成功请检查一下哦","backup_fail"],
 ["有新版本可以升级啦","upgrade_ready"],
 ["升级完成已经是最新版啦","upgrade_done"],
 ["网络断开啦先本地营业数据不会丢哦","offline"],
 ["网络恢复啦数据同步中","online"],
 ["数据同步完成","sync_done"],
 ["同步没成功稍后会自动重试","sync_fail"],
 ["现金清点完成","cash_count_done"],
 ["加菜成功已同步后厨","add_dish"],
 ["菜品已加入","dish_added"],
 ["退菜成功","return_dish"],
 ["赠菜成功","gift_dish"],
 ["催菜已发送后厨收到啦","urge_dish"],
 ["菜做好啦请上菜","dish_ready"],
 ["菜上齐啦","all_dishes_done"],
 ["转台成功","transfer_table"],
 ["合台成功","merge_table"],
 ["拆台成功","split_table"],
 ["清台完成","clear_table"],
 ["桌台已预订","table_reserved"],
 ["预结单已打印","prebill"],
 ["已挂单","hold_order"],
 ["取单成功","retrieve_order"],
 ["订单已取消","cancel_order"],
 ["接单成功","order_accepted"],
 ["订单超时啦请及时处理","order_timeout"],
 ["后厨有新订单啦","kitchen_new_order"],
 ["后厨催菜啦请加快出餐","kitchen_urge"],
 ["后厨单已打印","kitchen_print_done"],
 ["已恢复供应","soldout_recover"],
 ["已清空","cart_cleared"],
 ["客人已入座","guest_seated"],
 ["贵宾到店啦请接待","vip_arrived"],
 ["支付没成功请重试一下哦","pay_fail"],
 ["等待顾客付款","pay_waiting"],
 ["付款超时啦","pay_timeout"],
 ["扫码收款成功","pay_qr_success"],
 ["请扫码付款","scan_pay_please"],
 ["付款码不对哦请重新扫一下","pay_code_invalid"],
 ["退款成功","refund_success"],
 ["退款没成功请检查一下","refund_fail"],
 ["优惠已生效","discount_applied"],
 ["优惠券核销成功","coupon_used"],
 ["这张券不能用哦请看一下原因","coupon_invalid"],
 ["团购券核销成功","groupbuy_redeemed"],
 ["团购新订单来啦","groupbuy_new"],
 ["发票开好啦","invoice_done"],
 ["钱箱已打开","cash_drawer_open"],
 ["分单完成","split_bill"],
 ["AA结账完成","aa_done"],
 ["挂账成功","credit_success"],
 ["免单成功","free_success"],
 ["反结账成功","reverse_checkout"],
 ["账单已作废","void_bill"],
 ["会员余额支付成功","member_pay_success"],
 ["储值成功","member_recharge_success"],
 ["积分已到账","member_points"],
 ["会员升级啦恭喜恭喜","member_upgrade"],
 ["今天有会员过生日别忘了送祝福哦","member_birthday"],
 ["优惠券已发放","coupon_issued"],
 ["优惠券快到期啦","coupon_expire"],
 ["新会员加入欢迎欢迎","new_member_welcome"],
 ["新活动开始啦","activity_start"],
 ["活动结束啦","activity_end"],
 ["外卖新订单来啦请及时接单","delivery_new"],
 ["外卖已接单","delivery_accepted"],
 ["外卖顾客催单啦","delivery_urge"],
 ["外卖订单已取消","delivery_cancel"],
 ["外卖退款申请来啦请处理","delivery_refund"],
 ["外卖餐做好啦请打包","delivery_ready"],
 ["骑手已取餐","delivery_pickup"],
 ["外卖订单快超时啦","delivery_timeout"],
 ["骑手到店啦","rider_arrived"],
 ["新预订来啦","reserve_new"],
 ["预订客人快到啦准备接待哦","reserve_remind"],
 ["预订时间快到啦","reserve_time_remind"],
 ["预订已取消","reserve_cancel"],
 ["有客人取号等位啦","wait_new"],
 ["等位客人等太久啦","wait_timeout"],
 ["过号啦","wait_pass"],
 ["座位准备好啦","seat_ready"],
 ["有新客诉啦请及时处理","complaint_new"],
 ["有新评价啦","review_new"],
 ["有差评啦请及时处理","rating_bad"],
 ["采购到货啦请验收","purchase_arrived"],
 ["盘点完成","stock_count_done"],
 ["有原料快过期啦请及时处理","stock_expire"],
 ["原料用完啦请及时补货","stock_out"],
 ["库存不足啦","stock_low_suffix"],
 ["供应商付款完成","supplier_pay"],
 ["打印机恢复正常啦","printer_online"],
 ["打印机离线啦请检查一下","printer_offline"],
 ["打印机没纸啦请装纸","printer_no_paper"],
 ["打印机卡纸啦请处理一下","printer_jam"],
 ["打印成功","print_success"],
 ["打印队列有点忙请稍等","print_queue_full"],
 ["标签打印完成","label_print_done"],
 ["电子秤连接成功","scale_connected"],
 ["电子秤离线啦","scale_offline"],
 ["设备离线啦请检查一下","device_offline"],
 ["叫号完成","caller_done"],
 ["我在呢有什么可以帮您","assistant_hello"],
 ["好啦已经帮您弄好啦","assistant_done"],
 ["稍等一下哦我马上处理","assistant_wait"],
 ["不好意思我没听懂再说一次好吗","assistant_not_understand"],
 ["出了点小问题请再试一次哦","assistant_error"],
 ["拜拜欢迎下次再来","goodbye"],
 ["早上好新的一天生意兴隆","good_morning"],
 ["晚安今天辛苦啦","good_night"],
 ["生日快乐祝您天天开心","happy_birthday"],
 ["恭喜恭喜","congratulations"],
 ["祝您用餐愉快","enjoy_meal"],
 ["谢谢等待","thanks_wait"],
 ["不好意思让您久等啦","sorry_wait"],
 ["请稍等","please_wait"],
 ["马上来啦","coming"],
 ["请检查一下","please_check"],
 ["请及时处理","please_handle"],
 ["已完成","suffix_done"],
 ["已做好","dish_done_suffix"],
 ["餐好啦","meal_ready_suffix"],
 ["订单好啦","order_ready_suffix"],
 ["号餐好啦请取餐","pickup_ready_suffix"],
 ["号顾客请入座","seat_please_suffix"],].sort(function(a,b){return b[0].length-a[0].length});
function vpA(name){return {a:name}}
function vpNumSegs(n){
 n=Math.floor(Math.abs(n));
 if(n===0)return [vpA("num_0")];
 if(n>=100000000){var hi=Math.floor(n/100000000),lo=n%100000000;
  var s=vpNumSegs(hi);s.push(vpA("num_yi"));
  if(lo){if(lo<10000000)s.push(vpA("num_0"));s=s.concat(vpNumSegs(lo))}return s}
 if(n>=10000){var hi2=Math.floor(n/10000),lo2=n%10000;
  var s2=hi2<10?[vpA("wan_"+hi2)]:vpNumSegs(hi2).concat([vpA("num_wan")]);
  if(lo2){if(lo2<1000)s2.push(vpA("num_0"));s2=s2.concat(vpNumSegs(lo2))}return s2}
 if(n>=1000){var q=Math.floor(n/1000),r=n%1000,s3=[vpA("thousand_"+q)];
  if(r){if(r<100)s3.push(vpA("num_0"));s3=s3.concat(vpNumSegs(r))}return s3}
 if(n>=100){var h=Math.floor(n/100),r2=n%100,s4=[vpA("hundred_"+h)];
  if(r2){if(r2<10)s4.push(vpA("num_0"));s4=s4.concat(vpNumSegs(r2))}return s4}
 if(n>=20){var t=Math.floor(n/10),d=n%10,s5=[vpA("num_"+(t*10))];
  if(d)s5.push(vpA("num_"+d));return s5}
 return [vpA("num_"+n)]}
function vpDigitsSegs(str){
 var s=[],str2=String(str||"").toUpperCase();
 for(var i=0;i<str2.length;i++){var c=str2[i];
  if(c>="0"&&c<="9")s.push(vpA("num_"+c));
  else if(c>="A"&&c<="Z")s.push(vpA("letter_"+c.toLowerCase()))}
 return s}
function vpAmountSegs(str,suffixClip){
 var parts=String(str).split("."),intPart=parseInt(parts[0],10)||0,cents=0;
 if(parts[1])cents=parseInt((parts[1]+"00").slice(0,2),10)||0;
 var s=vpNumSegs(intPart);
 if(suffixClip){
  if(cents){s.push(vpA("unit_dot"));
   s=s.concat(vpDigitsSegs((cents<10?"0":"")+cents))}
  s.push(vpA(suffixClip));return s}
 s.push(vpA("yuan"));
 if(!cents){s.push(vpA("unit_zheng"));return s}
 var jiao=Math.floor(cents/10),fen=cents%10;
 if(jiao){s.push(vpA("num_"+jiao));s.push(vpA("unit_jiao"))}
 if(fen){s.push(vpA("num_"+fen));s.push(vpA("unit_fen"))}
 return s}
function vpCnNum(s){
 var map={"零":0,"一":1,"二":2,"两":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9};
 var units={"十":10,"百":100,"千":1000},result=0,current=null;
 for(var i=0;i<s.length;i++){var c=s[i];
  if(map[c]!==undefined)current=map[c];
  else if(units[c]){result+=(current===null?1:current)*units[c];current=null}
  else return null}
 return result+(current||0)}
function vpPrefixSegs(prefix){
 var p=String(prefix||"").trim();
 var m=p.match(/^([A-Za-z]{1,3}\d{1,4}|\d{1,5}|[零一二三四五六七八九两十百千]+)(号桌|桌|号)?$/);
 if(m&&(/[0-9A-Za-z]/.test(m[1])||m[2])){
  var s;
  if(/[A-Za-z]/.test(m[1]))s=vpDigitsSegs(m[1]);
  else if(/^\d+$/.test(m[1]))s=vpNumSegs(parseInt(m[1],10));
  else{var v=vpCnNum(m[1]);if(v===null)return [{t:p}];s=vpNumSegs(v)}
  if(m[2]==="号桌"){s.push(vpA("unit_hao"));s.push(vpA("unit_zhuo"))}
  else if(m[2]==="桌")s.push(vpA("unit_zhuo"));
  else if(m[2]==="号")s.push(vpA("unit_hao"));
  return s}
 return [{t:p}]}
var VP_UNIT_MAP={"号桌":["unit_hao","unit_zhuo"],"号":["unit_hao"],"桌":["unit_zhuo"],
 "人":["unit_ren"],"份":["unit_portion"],"道":["unit_dao"],"杯":["unit_bei"],
 "瓶":["unit_ping"],"斤":["unit_jin"],"公斤":["unit_kg"],"个":["unit_ge"],
 "件":["unit_jian"],"台":["unit_tai"],"单":["unit_dan"],"张":["unit_zhang"],
 "次":["unit_ci"],"天":["unit_tian"],"小时":["unit_hour"],"分钟":["unit_minute"],
 "积分":["unit_points"],"人份":["unit_ren","unit_portion"]};
function vpGenericSegs(text){
 var s=String(text||"").replace(/(\d)\.(\d)/g,"$1\u0001$2")
  .replace(/[，。！？、；：,.!?;:\s]/g,"").replace(/\u0001/g,".");
 if(!s||s.length>60)return null;
 var segs=[],i=0,presetChars=0;
 while(i<s.length){
  var rest=s.slice(i),m;
  if((m=rest.match(/^手机尾号(\d{4})/))){
   segs.push(vpA("phone_tail_prefix"));
   segs=segs.concat(vpDigitsSegs(m[1]));
   presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^(\d+(?:\.\d{1,2})?)元/))){
   segs=segs.concat(vpAmountSegs(m[1]));presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^(\d+(?:\.\d+)?)%/))){
   segs.push(vpA("percent_prefix"));
   segs=segs.concat(vpNumSegs(parseInt(m[1],10)));
   if(m[1].indexOf(".")>=0){segs.push(vpA("unit_dot"));
    segs=segs.concat(vpDigitsSegs(m[1].split(".")[1]))}
   presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^([A-Za-z]{1,3}\d{1,4})(号桌|桌|号)?/))){
   segs=segs.concat(vpDigitsSegs(m[1]));
   if(m[2])VP_UNIT_MAP[m[2]].forEach(function(u){segs.push(vpA(u))});
   presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^(\d+(?:\.\d+)?)(号桌|公斤|小时|分钟|积分|人份|号|桌|人|份|道|杯|瓶|斤|个|件|台|单|张|次|天)/))){
   if(m[1].indexOf(".")>=0){
    segs=segs.concat(vpNumSegs(parseInt(m[1],10)));
    segs.push(vpA("unit_dot"));
    segs=segs.concat(vpDigitsSegs(m[1].split(".")[1]))}
   else segs=segs.concat(vpNumSegs(parseInt(m[1],10)));
   VP_UNIT_MAP[m[2]].forEach(function(u){segs.push(vpA(u))});
   presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^\d{7,}/))){
   segs=segs.concat(vpDigitsSegs(m[0]));presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^\d+(?:\.\d+)?/))){
   if(m[0].indexOf(".")>=0){
    segs=segs.concat(vpNumSegs(parseInt(m[0],10)));
    segs.push(vpA("unit_dot"));
    segs=segs.concat(vpDigitsSegs(m[0].split(".")[1]))}
   else segs=segs.concat(vpNumSegs(parseInt(m[0],10)));
   presetChars+=m[0].length;i+=m[0].length;continue}
  var matched=null;
  for(var j=0;j<VOICE_PRESET_PHRASES.length;j++){
   if(rest.indexOf(VOICE_PRESET_PHRASES[j][0])===0){matched=VOICE_PRESET_PHRASES[j];break}}
  if(matched){segs.push(vpA(matched[1]));
   presetChars+=matched[0].length;i+=matched[0].length;continue}
  var last=segs[segs.length-1];
  if(last&&last.t)last.t+=s[i];else segs.push({t:s[i]});
  i++}
 if(!segs.length||!presetChars)return null;
 if(presetChars/s.length<0.45)return null;
 return segs}
function voicePresetSegments(text){
 var t=String(text||"").replace(/\s+/g,"").replace(/。$/,"");
 var exact=VOICE_PRESET_EXACT[t]||VOICE_PRESET_EXACT[t+"。"]
  ||VOICE_PRESET_EXACT[t.replace(/[，。！？、；：]/g,"")];
 if(exact)return [{a:exact}];
 var m;
 if((m=t.match(/^收款到账([\d.]+)元，(.+?)(?:支付)?$/))){
  var payMap={"微信":"yuan_wechat","支付宝":"yuan_alipay","现金":"yuan_cash",
   "刷卡":"yuan_card","会员余额":"yuan_balance","余额":"yuan_balance",
   "挂账":"yuan_credit","签单":"yuan_credit","免单":"yuan_free","组合":"yuan_combo"};
  if(payMap[m[2]])
   return [{a:"pay_received"}].concat(vpAmountSegs(m[1],payMap[m[2]]));
  return [{a:"pay_received"}].concat(vpAmountSegs(m[1]),[{t:m[2]+"支付"}])}
 if((m=t.match(/^(.+?)扫码下单$/)))return vpPrefixSegs(m[1]).concat([{a:"scan_order"}]);
 if((m=t.match(/^(.+?)呼叫服务员$/)))return vpPrefixSegs(m[1]).concat([{a:"call_waiter"}]);
 if((m=t.match(/^(.+?)(?:点餐)?已同步后厨$/)))
  return vpPrefixSegs(m[1]).concat([{a:"sync_kitchen"}]);
 if((m=t.match(/^请(\d+)号顾客取餐，?(.*)$/))){
  var ps=[{a:"please"}].concat(vpNumSegs(parseInt(m[1],10)),[{a:"pickup_suffix"}]);
  if(m[2])ps=ps.concat(vpGenericSegs(m[2])||[{t:m[2]}]);
  return ps}
 if((m=t.match(/^等位时间到，请(\d+)号(.+?)入座$/)))
  return [{a:"wait_time"},{a:"please"}].concat(vpNumSegs(parseInt(m[1],10)),[{a:"seat_suffix"}]);
 if((m=t.match(/^请(\d+)号(.+?)入座$/)))
  return [{a:"please"}].concat(vpNumSegs(parseInt(m[1],10)),[{a:"seat_suffix"}]);
 if((m=t.match(/^打印故障，(.+?)，单据已保留在补打队列，请检查打印机$/)))
  return [{a:"print_fault"},{t:m[1]},{a:"print_queue"}];
 if((m=t.match(/^打印故障，(.+)$/)))return [{a:"print_fault"},{t:m[1]}];
 if((m=t.match(/^补打成功，(.+?)已打印$/)))return [{a:"reprint_success"},{t:m[1]}];
 if((m=t.match(/^库存预警，(.+?)只剩([\d.]+)(公斤|斤|瓶|箱|袋|个|份)?$/))){
  var ss=[{a:"stock_warn"},{t:m[1]},{a:"only_left"}]
   .concat(vpNumSegs(parseInt(m[2],10)));
  if(m[2].indexOf(".")>=0){ss.push(vpA("unit_dot"));
   ss=ss.concat(vpDigitsSegs(m[2].split(".")[1]))}
  if(m[3]&&VP_UNIT_MAP[m[3]])ss.push(vpA(VP_UNIT_MAP[m[3]][0]));
  else if(m[3])ss.push({t:m[3]});
  return ss}
 if((m=t.match(/^库存预警，(.+?)，请及时补货$/)))
  return [{a:"stock_warn"},{t:m[1]},{a:"restock"}];
 if((m=t.match(/^库存预警，(.+)$/)))return [{a:"stock_warn"},{t:m[1]}];
 if((m=t.match(/^(.+?)已沽清，请及时补货$/)))
  return [{t:m[1]},{a:"soldout"},{a:"restock"}];
 if((m=t.match(/^(.+?)已沽清$/)))return [{t:m[1]},{a:"soldout"}];
 if((m=t.match(/^(.+?)已恢复供应$/)))return [{t:m[1]},{a:"soldout_recover"}];
 if((m=t.match(/^预订客人(.+?)已到店，请接待到(.+)$/)))
  return [{t:"预订客人"+m[1]},{a:"guest_arrived"}].concat(vpPrefixSegs(m[2]));
 if((m=t.match(/^来电(\d+)，请接预订$/)))
  return [{a:"incoming"}].concat(vpDigitsSegs(m[1]),[{a:"reserve_answer"}]);
 if((m=t.match(/^新会员(.+?)扫码办会员成功$/)))return [{a:"member_new"}];
 return vpGenericSegs(t)}
function speakPresetSegments(segs,token,fallbackText){
 var v=ensureVoiceCfg(),i=0;
 function next(){
  if(token!==_speakToken)return;
  if(i>=segs.length)return;
  var seg=segs[i++];
  if(seg.a){
   var au=new Audio("voice/"+seg.a+".mp3");
   au.volume=Math.min(1,Math.max(0,v.volume==null?1:v.volume));
   try{au.playbackRate=Math.min(1.25,Math.max(0.8,(v.rate||0.92)/0.92))}catch(e){}
   _humanAudio=au;
   var done=false;
   function go(){if(done)return;done=true;next()}
   au.onended=go;
   au.onerror=function(){if(done)return;done=true;
    /* 音频包缺失：整句回退系统语音，不再拼接 */
    if(token===_speakToken)speakBrowser(fallbackText,token)};
   (au.play()||Promise.resolve()).catch(function(){if(!done){done=true;
    if(token===_speakToken)speakBrowser(fallbackText,token)}});
  }else if(seg.t){
   try{var u=new SpeechSynthesisUtterance(retailText(seg.t));
    var vt=VOICE_TYPES.meadow;
    u.lang="zh-CN";
    u.volume=Math.min(1,Math.max(0,v.volume==null?1:v.volume));
    u.rate=Math.min(1.6,Math.max(0.5,(v.rate||0.92)*vt.rateMul));
    u.pitch=Math.min(2,Math.max(0.5,vt.pitch*(v.pitch||1)*voiceRecordingPitchMul(activeVoiceRecording())));
    var voice=pickVoice();if(voice)u.voice=voice;
    var done2=false;
    function go2(){if(done2)return;done2=true;next()}
    u.onend=go2;u.onerror=go2;
    speechSynthesis.speak(u);
    setTimeout(go2,1200+seg.t.length*420);
   }catch(e){next()}
  }else next()}
 next()}
function speakPresetOrBrowser(text,token){
 if(selectedSystemVoice()){speakBrowser(text,token);return}
 var segs=voicePresetSegments(text);
 if(segs&&segs.length){speakPresetSegments(segs,token,text);return}
 speakBrowser(text,token)}
function speak(text,force,kind){
 var v=ensureVoiceCfg();if(!v.on&&!force)return;
 text=String(text||"").trim();if(!text)return;
 speakStop();var token=_speakToken;
 window._catTalkUntil=Date.now()+Math.min(14000,1200+text.length*240);
 try{applyCat()}catch(e){}
 var rec=findVoiceRecording(kind,text);
 if(rec){
  playVoiceRecording(rec,function(){
   if(token===_speakToken)speakPresetOrBrowser(text,token)});
  return}
 speakPresetOrBrowser(text,token)}
function voicePreviewText(){
 var exact=selectedSystemVoice();
 if(exact)return systemVoicePreviewText(exact);
 return "您好呀，欢迎光临。我是您的小助手，祝您生意兴隆哦。"}
window.voiceSliderPreview=function(){
 var v=ensureVoiceCfg();
 var r=document.getElementById("vc-rate")||document.getElementById("av-rate");
 var pi=document.getElementById("vc-pitch")||document.getElementById("av-pitch");
 if(r)v.rate=parseFloat(r.value)||v.rate;
 if(pi)v.pitch=parseFloat(pi.value)||1;
 save();speak(voicePreviewText(),true);
 var el=document.getElementById("voiceNow");if(el)el.textContent=voiceNowText()};
function printFaultVoiceMuted(){
 if(S.settings&&S.settings.printFaultAlert===false)return true;
 var n=(S.printQueue||[]).filter(function(j){
  return j.status==="failed"||j.status==="queued"}).length;
 return n>0&&window._pfDismiss!=null&&window._pfDismiss>=n}
function stopPrintFaultVoice(){
 if(window._speakingKind==="print"&&typeof speakStop==="function")speakStop()}
function announce(kind,text){
 var v=ensureVoiceCfg();
 if(v.events&&v.events[kind]===false)return;
 if(kind==="print"&&printFaultVoiceMuted())return;
 window._speakingKind=kind;
 speak(text,false,kind);log("语音播报",text);save()}
/* 点击音效：开关 / 种类 / 音量，点菜与结账不同音 */
var _audioCtx=null;
function clickSoundCfg(){
 if(!S.settings.clickSound)
  S.settings.clickSound={on:true,type:"crisp",volume:0.6};
 if(S.settings.clickSound.vibrate===undefined)
  S.settings.clickSound.vibrate=true;
 if(!S.settings.clickSound.vibrateLevel)
  S.settings.clickSound.vibrateLevel="mid";
 return S.settings.clickSound}
function clickVibrate(kind){
 var cfg=clickSoundCfg();
 if(!cfg.vibrate||!navigator.vibrate)return;
 var base=cfg.vibrateLevel==="weak"?12:cfg.vibrateLevel==="strong"?45:25;
 try{
  if(kind==="pay")navigator.vibrate([base,60,base,60,base*2]);
  else if(kind==="dish")navigator.vibrate(base);
  else navigator.vibrate(Math.max(8,Math.round(base*0.6)));
 }catch(e){}}
function playClickSound(kind){
 var cfg=clickSoundCfg();
 if(!cfg.on||cfg.type==="none")return;
 var custom=cfg.custom&&cfg.custom[kind];
 if(custom&&custom.data){
  try{var au=new Audio(custom.data);
   au.volume=Math.min(1,Math.max(0,cfg.volume==null?0.6:cfg.volume));
   au.play()}catch(e){}
  return}
 try{
  if(!_audioCtx)_audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  if(_audioCtx.state==="suspended")_audioCtx.resume();
  var vol=Math.min(1,Math.max(0,cfg.volume==null?0.6:cfg.volume))*0.5;
  var types={crisp:{wave:"sine",dish:[880],pay:[880,1320],click:[660]},
   coin:{wave:"square",dish:[988,1319],pay:[988,1319,1568,2093],click:[988]},
   cashier:{wave:"triangle",dish:[659,880],pay:[523,659,784,1046],click:[587]},
   bell:{wave:"sine",dish:[1568],pay:[1568,2093],click:[1319]},
   sweet:{wave:"sine",dish:[784,988],pay:[784,988,1175],click:[659]},
   game:{wave:"square",dish:[523,784],pay:[523,659,784,1046,1319],click:[440]},
   soft:{wave:"triangle",dish:[523],pay:[523,784],click:[440]},
   electronic:{wave:"square",dish:[1046],pay:[1046,1568],click:[784]},
   wood:{wave:"sine",dish:[392],pay:[392,587],click:[330]}};
  var t=types[cfg.type]||types.crisp;
  var notes=kind==="pay"?t.pay:kind==="dish"?t.dish:t.click;
  notes.forEach(function(freq,i){
   var o=_audioCtx.createOscillator(),g=_audioCtx.createGain();
   var start=_audioCtx.currentTime+i*0.11;
   o.type=t.wave;o.frequency.value=freq;
   g.gain.setValueAtTime(vol,start);
   g.gain.exponentialRampToValueAtTime(0.001,start+0.16);
   o.connect(g);g.connect(_audioCtx.destination);
   o.start(start);o.stop(start+0.18)});
 }catch(e){}}
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=function(){
 try{refreshSystemVoicePickers()}catch(e){}};
/* 等位进度：当前叫到几号（最近一次叫号）+ 下一号（等待中最小号） */
function waitNowHtml(){
 var called=(S.waitCall||[]).filter(function(q){return q.status==="called"});
 var waiting=(S.waitCall||[]).filter(function(q){return q.status==="waiting"})
  .sort(function(a,b){return a.num-b.num});
 var cur=called.length?called.slice().sort(function(a,b){
  return (b.calledAt||0)-(a.calledAt||0)||b.num-a.num})[0]:null;
 var nxt=waiting.length?waiting[0]:null;
 function cell(label,q,main){
  return '<div style="flex:1 1 0;min-width:0;padding:10px 18px;text-align:center">'
   +'<div style="font-size:13px;color:var(--muted,#8a7a5c)">'+label+'</div>'
   +'<div style="font-size:'+(main?"34px":"26px")+';font-weight:800;line-height:1.15;white-space:nowrap">'
   +(q?q.num+" 号":"—")+'</div>'
   +'<div style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'
   +(q?esc(q.name||"")+" "+q.people+"人":"")+'</div></div>'}
 return '<div id="waitNowBar" style="display:flex;align-items:stretch;margin:4px 0 14px;'
  +'border:1.5px solid #c9a86a;box-shadow:0 0 0 2px #fff,0 0 0 3px rgba(201,168,106,.45);'
  +'border-radius:14px;background:rgba(255,255,255,.55)">'
  +cell("当前叫到",cur,true)
  +'<div style="width:1px;background:rgba(201,168,106,.55);margin:12px 0"></div>'
  +cell("下一号",nxt,false)
  +'<div style="width:1px;background:rgba(201,168,106,.55);margin:12px 0"></div>'
  +'<div style="flex:1 1 0;min-width:0;padding:10px 18px;text-align:center">'
  +'<div style="font-size:13px;color:var(--muted,#8a7a5c)">等位中</div>'
  +'<div style="font-size:26px;font-weight:800;line-height:1.15;white-space:nowrap">'
  +(called.length+waiting.length)+" 组</div>"
  +'<div style="font-size:14px">&nbsp;</div></div></div>'}
function waitListHtml(){
 var list=(S.waitCall||[]).filter(function(q){
  return q.status==="waiting"||q.status==="called"});
 var nowHM=nowT();
 if(!list.length)return '<div class="muted">暂无等位</div>';
 return list.map(function(q){
  var due=q.time&&q.status==="waiting"&&q.time<=nowHM;
  return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
   +'<b style="font-size:18px">'+q.num+' 号</b><span>'+esc(q.name)+" "+q.people+"人"
   +(q.phone?" · "+esc(maskPhone(q.phone)):"")+"</span>"
   +(q.time?'<span class="badge '+(due?"b-busy":"b-res")+'">预约 '+esc(q.time)+(due?" · 时间到":"")+"</span>"
           :'<span class="badge b-free">立即等位</span>')
   +(q.status==="called"?'<span class="badge b-busy">已叫号</span>':"")
   +(q.passed&&q.status!=="called"?'<span class="badge b-black">已过号</span>':"")
   +'<span class="grow" style="flex:1 1 0;min-width:0"></span>'
   +'<button class="btn pri" data-act="wait-call" data-id="'+q.id+'">'+(q.status==="called"?"重叫":"叫号")+"</button>"
   +'<button class="btn" data-act="wait-reprint" data-id="'+q.id+'">打印号码</button>'
   +'<button class="btn" data-act="fd-wait-pass" data-id="'+q.id+'">过号</button>'
   +'<button class="btn" data-act="wait-seat" data-id="'+q.id+'">入座</button>'
   +'<button class="btn" data-act="wait-cancel" data-id="'+q.id+'">取消</button></div>'}).join("")}
function waitCount(){return (S.waitCall||[]).filter(function(q){
 return q.status==="waiting"||q.status==="called"}).length}
/* 等位取号弹窗：取号打印和等位名单在同一个弹窗里（原等位列表合并进来）；
   名单里叫号/取消后刷新弹窗，正在填的姓名电话人数不丢 */
function waitOpenModal(fresh){
 var keep={};
 if(!fresh)["wt-name","wt-phone","wt-people","wt-time","wt-note"].forEach(function(i){
  var e=document.getElementById(i);if(e)keep[i]=e.value});
 showModal("<h2>等位取号</h2>"
  +waitNowHtml()
  +'<div class="cols"><label class="f"><span>姓名</span><input id="wt-name" placeholder="客人姓名，可不填" aria-label="等位姓名"></label>'
  +'<label class="f"><span>手机号</span><input id="wt-phone" placeholder="手机号，可不填" inputmode="tel" aria-label="等位手机号"></label>'
  +'<label class="f"><span>人数</span><input id="wt-people" type="number" value="2" min="1" aria-label="等位人数"></label>'
  +'<label class="f"><span>等位时间（不填就是现在）</span><input id="wt-time" type="time" aria-label="等位时间"></label></div>'
  +'<label class="f"><span>备注</span><input id="wt-note" placeholder="如 靠窗 / 儿童椅 / 包间" aria-label="等位备注"></label>'
  +'<p class="muted">点「打印等位号码」自动取号并打印号码单给客人，同时登记到下面名单。</p>'
  +'<h3 style="margin:16px 0 2px">等位名单（'+waitCount()+' 组）</h3>'
  +'<div id="waitListInModal">'+waitListHtml()+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
  +'<button class="btn" data-act="wait-register">只登记不打印</button>'
  +'<button class="btn pri big" data-act="wait-print">打印等位号码</button></div>',true);
 Object.keys(keep).forEach(function(i){
  var e=document.getElementById(i);if(e)e.value=keep[i]})}
function waitCallHtml(){
 var list=(S.waitCall||[]).filter(function(q){
  return q.status==="waiting"||q.status==="called"});
 var h=waitNowHtml()+'<div class="card"><h3>等位取号</h3>'
  +'<div class="info-grid" style="margin-bottom:12px">'
  +'<div><div class="l">等位中</div><div class="v">'+list.filter(function(q){return q.status==="waiting"}).length+' 组</div></div>'
  +'<div><div class="l">已叫号</div><div class="v">'+list.filter(function(q){return q.status==="called"}).length+' 组</div></div></div>'
  +'<div class="row" style="align-items:flex-end">'
  +'<label class="f grow"><span>姓名</span><input id="wc-name" placeholder="姓名" aria-label="等位姓名"></label>'
  +'<label class="f grow"><span>手机号</span><input id="wc-phone" placeholder="手机号" inputmode="tel" aria-label="等位手机号"></label>'
  +'<label class="f"><span>人数</span><input id="wc-people" type="number" placeholder="人数" style="width:90px" aria-label="等位人数"></label>'
  +'<label class="f"><span>等位时间</span><input id="wc-time" type="time" aria-label="等位时间"></label></div>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big grow" data-act="wait-add" data-mode="now">立即等位</button>'
  +'<button class="btn teal big grow" data-act="wait-add" data-mode="time">按所选时间等位</button></div></div>';
 h+='<div class="card" id="waitListCard"><h3>等位中（'+list.length+'）</h3>'
  +waitListHtml()
  +"</div>";
 return h}
/* 叫号器链接状态必须诚实：只有真收到设备应答才算已链接。电脑版程序桥接在
   收到叫号器硬件应答后回调 window.__dscjCallerAck()；只打开设置开关不算，
   此时叫号实际走系统语音。应答标记只存内存、不落盘，刷新后重新未验证。 */
var _callerAckAt=0;
function callerVerified(){return !!_callerAckAt}
window.__dscjCallerAck=function(){_callerAckAt=Date.now();
 if(typeof render==="function")try{render()}catch(e){}};
/* 叫号器链接：叫号走设备里叫号器的前缀/后缀/语音/音量/语速/重复次数；
   叫号器没启用时退回系统语音播报 */
function callerSpeakText(text){
 var cl=ensureDevices().caller;
 if(!cl.on)return false;
 try{var vtk=Object.keys(VOICE_TYPES).filter(function(k){
   return VOICE_TYPES[k].name===cl.voice})[0];
  var vt=VOICE_TYPES[vtk]||VOICE_TYPES.meadow,reps=parseInt(cl.repeat,10)||1;
  var cv=pickVoice(vtk);
  for(var i=0;i<reps;i++){var u=new SpeechSynthesisUtterance(text);
   if(cv)u.voice=cv;
   u.lang=vt.lang||"zh-CN";u.volume=cl.volume/100;u.pitch=vt.pitch;
   u.rate=(cl.rate==="慢"?0.8:cl.rate==="快"?1.25:1)*vt.rateMul;
   speechSynthesis.speak(u)}}catch(e){}
 log("叫号器",text+" · "+cl.conn);return true}
/* ---------- 语音读客户信息 + 制作单二维码扫码自动叫号 ----------
   制作单/后厨单上印二维码（内容 DSCJ1|CALL|...，只带号码/单号/桌台/姓名/手机尾号），
   扫码枪（键盘模式）或摄像头扫到就自动叫号，并按语音设置读客户信息。 */
function voiceCallCfg(){
 var v=S.settings.voice;
 if(!v.callQr||typeof v.callQr!=="object")v.callQr={};
 var c=v.callQr;
 if(c.on===undefined)c.on=true;
 if(!c.showBtnByMode||typeof c.showBtnByMode!=="object"){c.showBtnByMode={};
  if(c.showBtn===false){c.showBtnByMode["快餐"]=false;c.showBtnByMode["奶茶"]=false}}
 if(c.readCustomer===undefined)c.readCustomer=true;
 if(c.printQr===undefined)c.printQr=true;
 if(!c.phone)c.phone="tail";
 if(!c.template)c.template="请{号码}号顾客取餐，{姓名}，{手机}，{菜品}";
 if(!c.templateTable)c.templateTable="{桌台}桌{姓名}，{人数}，{菜品}已做好";
 return c}
function phoneTail(ph){var d=String(ph||"").replace(/\D/g,"");
 return d.length>=4?d.slice(-4):""}
function callSpeakText(info){
 var c=voiceCallCfg();
 if(!c.readCustomer)return "";
 var tpl=info.num?c.template:c.templateTable;
 var phoneTxt="";
 if(info.phone&&c.phone==="full")phoneTxt="手机号"+info.phone;
 else if((info.phone||info.tail)&&c.phone==="tail")
  phoneTxt="手机尾号"+(phoneTail(info.phone)||info.tail);
 var txt=tpl.replace(/\{号码\}/g,info.num||"")
  .replace(/\{姓名\}/g,info.name||"")
  .replace(/\{手机\}/g,phoneTxt)
  .replace(/\{桌台\}/g,info.table||"")
  .replace(/\{人数\}/g,info.people?info.people+"人":"")
  .replace(/\{菜品\}/g,(info.items||"").replace(/\n/g,"、"))
  .replace(/\{店名\}/g,S.store.name||"");
 txt=txt.replace(/[，,、]{2,}/g,"，").replace(/^[，,、\s]+/,"")
  .replace(/[，,、\s]+$/,"").replace(/，([。！？])/g,"$1");
 return txt}
function callPickup(num,info){
 var cl=ensureDevices().caller;
 var txt=info?callSpeakText(Object.assign({},info,{num:num||info.num})):"";
 if(txt){
  if(!callerSpeakText(txt))announce("call",txt);
  return cl.on&&callerVerified()}
 if(!callerSpeakText(cl.prefix+num+cl.suffix))
  announce("call","请 "+num+" 号顾客取餐");
 return cl.on&&callerVerified()}
function callQrPayload(o){
 var parts=[["q",o.num],["bill",o.billId],["table",o.table],
  ["name",o.name],["tail",phoneTail(o.phone)||o.tail],
  ["people",o.people],
  ["items",String(o.items||"").replace(/\n/g,"、").slice(0,120)]];
 return "DSCJ1|CALL|"+parts.filter(function(kv){
   return kv[1]!==undefined&&kv[1]!==null&&kv[1]!==""})
  .map(function(kv){return kv[0]+"="+encodeURIComponent(kv[1])}).join("|")}
function parseCallQr(text){
 var t=String(text||"").trim();
 var idx=t.indexOf("DSCJ1|CALL|");
 if(idx<0)return null;
 var o={};
 t.slice(idx+11).split("|").forEach(function(seg){
  var eq=seg.indexOf("=");if(eq<0)return;
  try{o[seg.slice(0,eq)]=decodeURIComponent(seg.slice(eq+1))}
  catch(e){o[seg.slice(0,eq)]=seg.slice(eq+1)}});
 return{num:o.q?parseInt(o.q,10):"",billId:o.bill||"",table:o.table||"",
  name:o.name||"",tail:o.tail||"",people:o.people||"",items:o.items||""}}
function queueInfoOf(q){
 if(!q)return{};
 var b=q.billId?(S.bills||[]).filter(function(x){return x.id===q.billId})[0]:null;
 return{num:q.num,billId:q.billId||"",name:q.name||(b&&b.memberName)||"",
  phone:q.phone||(b&&b.memberPhone)||"",
  items:q.items||(b?b.items.filter(function(i){return i.status!=="returned"})
   .map(function(i){return i.name+" x"+i.qty}).join("、"):"")}}
function handleCallQr(text,src){
 var info=parseCallQr(text);
 if(!info)return false;
 if(!voiceCallCfg().on){toast("扫码自动叫号已关，在系统设置→语音播报里打开");return true}
 var q=null;
 if(info.billId)q=S.queue.filter(function(x){return x.billId===info.billId})[0];
 if(!q&&info.num)q=S.queue.filter(function(x){return x.num===info.num})[0];
 if(q){
  var again=q.status==="called";
  q.status="called";q.calledAt=nowT();q.calledSeq=Date.now();
  if(!q.name&&info.name)q.name=info.name;
  if(!q.items&&info.items)q.items=info.items;
  var full=queueInfoOf(q);
  Object.keys(info).forEach(function(k){if(!full[k])full[k]=info[k]});
  var linked=callPickup(q.num,full);
  log("扫码叫号",(src||"扫码")+" 制作单二维码 "+q.num+"号"
   +(full.name?" "+full.name:"")+(again?"（重叫）":""));
  save();closeModal();render();
  toast((again?"已重叫 ":"已自动叫号 ")+q.num+" 号"
   +(full.name?" · "+full.name:"")
   +(linked?" · 叫号器":" · 语音播报"));
  return true}
 if(info.table){
  var t=(S.tables||[]).filter(function(x){return x.name===info.table})[0];
  var m=t&&t.memberId&&typeof memberById==="function"?memberById(t.memberId):null;
  var tinfo={table:info.table,name:info.name||(m&&m.name)||"",
   phone:(m&&m.phone)||"",tail:info.tail,
   people:info.people||(t&&t.people)||"",items:info.items};
  var txt=callSpeakText(tinfo)||(info.table+"桌菜已做好");
  if(!callerSpeakText(txt))announce("call",txt);
  log("扫码叫号",(src||"扫码")+" 后厨单二维码 "+info.table+"桌"
   +(tinfo.name?" "+tinfo.name:""));
  save();closeModal();render();
  toast("已自动叫号 "+info.table+"桌"+(tinfo.name?" · "+tinfo.name:""));
  return true}
 if(info.num){
  callPickup(info.num,info);
  log("扫码叫号",(src||"扫码")+" 制作单二维码 "+info.num+"号（队列里已不在，照样叫）");
  save();closeModal();render();
  toast("已自动叫号 "+info.num+" 号"+(info.name?" · "+info.name:""));
  return true}
 toast("这个二维码里没有号码或桌台");
 return true}
/* 扫码枪键盘模式：快速输入以回车结束，认出制作单二维码就自动叫号 */
var _scanBuf="",_scanAt=0;
document.addEventListener("keydown",function(e){
 var now=Date.now();
 if(now-_scanAt>150)_scanBuf="";
 _scanAt=now;
 if(e.key==="Enter"){
  var t=_scanBuf;_scanBuf="";
  if(t.indexOf("DSCJ1|CALL|")>=0){
   e.preventDefault();e.stopPropagation();
   handleCallQr(t,"扫码枪")}
  else if(t.length>=8&&!(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||""))
   &&typeof scanRoute==="function"){
   e.preventDefault();e.stopPropagation();scanRoute(t,"扫码枪")}
  return}
 if(e.key&&e.key.length===1)_scanBuf=(_scanBuf+e.key).slice(-400);
},true);
var _callScanStream=null,_callScanIv=null;
function callScanStop(){
 if(_callScanIv){clearInterval(_callScanIv);_callScanIv=null}
 if(_callScanStream){
  _callScanStream.getTracks().forEach(function(tr){tr.stop()});
  _callScanStream=null}}
function callScanModal(){
 showModal("<h2>扫制作单二维码叫号</h2>"
  +'<video id="callScanVideo" class="scan-video" muted playsinline></video>'
  +'<p class="muted" id="callScanHint">把制作单上的二维码对准摄像头，扫到自动叫号；'
  +'扫码枪直接扫也可以，不用点输入框。</p>'
  +'<div class="row"><input id="callScanText" class="grow" placeholder="扫码枪扫这里，或粘贴二维码内容" aria-label="二维码内容">'
  +'<button class="btn pri big" data-act="call-scan-go">叫号</button></div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
 var hint=$("#callScanHint"),vd=$("#callScanVideo");
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
  ||typeof BarcodeDetector==="undefined"){
  if(hint)hint.textContent="这台设备没有可用摄像头扫码：用扫码枪扫制作单二维码，或把二维码内容粘贴到下面点叫号。";
  if(vd)vd.style.display="none";
  var inp=$("#callScanText");if(inp)inp.focus();
  return}
 navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}})
 .then(function(stream){
  _callScanStream=stream;
  if(!document.body.contains(vd)){callScanStop();return}
  vd.srcObject=stream;vd.play();
  var det=new BarcodeDetector({formats:["qr_code"]}),tries=0;
  _callScanIv=setInterval(function(){
   tries++;
   det.detect(vd).then(function(codes){
    if(codes.length&&handleCallQr(codes[0].rawValue||"","摄像头")){
     callScanStop()}
    else if(tries>120){callScanStop();
     if(hint)hint.textContent="还没扫到，对准制作单二维码再试，或用扫码枪扫。"}
   }).catch(function(){});
  },400);
 }).catch(function(){
  if(hint)hint.textContent="没拿到摄像头权限：允许后重试，或用扫码枪扫制作单二维码。";
  if(vd)vd.style.display="none"})}
function callScanHtml(){
 return '<div class="row" style="margin-top:10px">'
  +'<button class="btn teal big" data-act="call-scan-open">📷 扫制作单叫号</button>'
  +'<input id="call-scan-input" class="grow" placeholder="扫码枪扫制作单二维码" aria-label="扫码叫号输入">'
  +'<button class="btn" data-act="call-scan-input-go">叫号</button></div>'}

/* ---------- 验券扫码：摄像头扫二维码/条码、扫码枪扫入、手动输券码 ----------
   美团/大众/抖音/自有券统一查券：已核销/已关闭/未满门槛如实报失败原因；
   平台券未接平台接口时金额按券面/商家确认，记录里标注，不假装平台已确认。 */
var _couponScanStream=null,_couponScanIv=null,_couponPending=null,_coCouponAutoAmt=null;
function couponScanStop(){
 if(_couponScanIv){clearInterval(_couponScanIv);_couponScanIv=null}
 if(_couponScanStream){
  _couponScanStream.getTracks().forEach(function(tr){tr.stop()});
  _couponScanStream=null}}
function couponPlatformDetect(text){
 var t=String(text||"").toLowerCase();
 if(t.indexOf("meituan")>=0||t.indexOf("美团")>=0)return "美团团购";
 if(t.indexOf("dianping")>=0||t.indexOf("大众点评")>=0||t.indexOf("大众")>=0)return "大众点评";
 if(t.indexOf("douyin")>=0||t.indexOf("抖音")>=0)return "抖音团购";
 if(t.indexOf("kuaishou")>=0||t.indexOf("快手")>=0)return "快手团购";
 if(t.indexOf("xiaohongshu")>=0||t.indexOf("小红书")>=0)return "小红书团购";
 return ""}
function couponParse(raw){
 var text=String(raw||"").trim();
 var out={code:"",platform:couponPlatformDetect(text),name:"",amount:0,raw:text};
 if(!text)return out;
 function kv(seg){var o={};String(seg).split(/[|&;]/).forEach(function(x){
   var i=x.indexOf("=");if(i<0)return;
   try{o[x.slice(0,i).trim()]=decodeURIComponent(x.slice(i+1).trim())}
   catch(e){o[x.slice(0,i).trim()]=x.slice(i+1).trim()}});return o}
 function pick(o){out.code=out.code||o.code||o.coupon||o.voucher||o.ticket||o.no||o.id||"";
  out.name=out.name||o.name||o.title||"";
  out.amount=out.amount||parseFloat(o.amount||o.amt||o.price||o.value)||0;
  if(o.platform)out.platform=couponPlatformDetect(o.platform)||o.platform}
 var idx=text.indexOf("DSCJ1|COUPON|");
 if(idx>=0)pick(kv(text.slice(idx+13)));
 if(!out.code&&text.charAt(0)==="{"){
  try{pick(JSON.parse(text))}catch(e){}}
 if(!out.code&&/^https?:\/\//i.test(text)){
  try{var u=new URL(text),o={};
   u.searchParams.forEach(function(v,k){o[k]=v});pick(o);
   if(!out.code){var seg=u.pathname.split("/").filter(Boolean);
    out.code=seg.length?seg[seg.length-1]:""}}
  catch(e){}}
 if(!out.code&&text.indexOf("=")>=0)pick(kv(text));
 if(!out.code)out.code=text.replace(/\s+/g,"");
 out.code=String(out.code).trim().replace(/^["'，,。]+|["'，,。]+$/g,"");
 if(!out.amount){
  var m=text.match(/(?:抵扣|金额|面额|¥|￥)\s*(\d+(?:\.\d+)?)/);
  if(m&&text!==out.code)out.amount=parseFloat(m[1])||0}
 return out}
function couponSelectedPlatform(ctx){
 var el=$(ctx==="marketing"?"#tg-platform":"#co-coupon-platform");
 return el?el.value:""}
function couponManualAmt(ctx,source){
 if(ctx==="marketing")return parseFloat(($("#tg-amt")||{}).value)||0;
 var v=parseFloat(($("#co-coupon-amt")||{}).value)||0;
 if(source==="摄像头扫码"&&_coCouponAutoAmt!==null&&v===_coCouponAutoAmt)return 0;
 return v}
function couponLookup(parsed,ctx,source){
 ensureMarketingCfg();
 var r={ok:false,pending:false,code:parsed.code||"",name:parsed.name||"",
  platform:parsed.platform||couponSelectedPlatform(ctx)||"团购验券",
  amount:0,threshold:0,status:"",reason:"",source:source||"手动输入",
  memberCoupon:null,couponTpl:null};
 function fail(reason){r.status="核销失败";r.reason=reason;return r}
 if(r.code.length<4)return fail("券码太短或没扫清，重新扫一次或手动输完整券码");
 var _norm=function(x){return String(x||"").toUpperCase().replace(/[\s-]/g,"")};
 var dup=S.groupBuyLog.filter(function(g){return _norm(g.code)===_norm(r.code)})[0]
  ||(S.couponVerifyLog||[]).filter(function(g){
    return g.status==="已核销"&&_norm(g.code)===_norm(r.code)})[0];
 if(dup)return fail("这张券已核销（"+dup.date+" "+dup.time+"，"+(dup.platform||"团购")
  +"抵扣 "+money(dup.amount)+"），不能重复用");
 var own=null,tpl=null;
 (S.members||[]).forEach(function(m){
  (m.coupons||[]).concat(m.coupon?[m.coupon]:[]).forEach(function(c){
   if(c&&c.id===r.code)own={c:c,m:m}})});
 tpl=S.coupons.filter(function(c){return c.id===r.code||c.name===r.code})[0]||null;
 if(own||tpl){
  r.platform="自有券";
  var c0=own?own.c:tpl;
  r.name=r.name||c0.name;r.amount=c0.amount||0;r.threshold=c0.threshold||0;
  r.memberCoupon=own?own.c:null;r.couponTpl=tpl
   ||S.coupons.filter(function(c){
     return (own.c.tplId&&c.id===own.c.tplId)||c.name===own.c.name})[0]||null;
  if(own&&own.c.used)return fail("这张自有券已使用，不能重复核销");
  if(r.couponTpl&&r.couponTpl.on===false)
   return fail("这张券已关闭（营销活动里关的），打开后才能核销");
  if(tpl&&!own&&tpl.stock<=0&&tpl.issued>0)
   return fail("这张券库存已发完，不能再核销");
 }else if(r.platform==="自有券"){
  return fail("自有券里没查到这张券，检查券码是不是输错了");
 }else r.unverified=true;/* 外部平台券:接口未接通,不能自动查真伪 */
 var _mkTable=ctx==="checkout"?coMarketTable():null;
 var _mkChk=null;
 if(own||tpl)_mkChk=couponMarketCheck(own?own.c:tpl,_mkTable);
 else if(r.name){var _gb=(S.promos||[]).concat(S.coupons||[])
   .filter(function(x){return x.name===r.name})[0];
  if(_gb)_mkChk=marketBindCheck(["promos","coupons","groupBuys"],[_gb.id],_mkTable)}
 if(_mkChk&&!_mkChk.ok)
  return fail("不在可用市别时段："+_mkChk.reason+"，不能核销");
 if(ctx==="checkout"&&co&&r.threshold){
  var sub=orderTotal(coItems());
  if(sub<r.threshold)return fail("未满使用门槛：满 "+money(r.threshold)
   +" 可用，本单 "+money(sub)+"，还差 "+money(r.threshold-sub))}
 if(!r.amount)r.amount=parsed.amount||couponManualAmt(ctx,source)||0;
 if(!r.name)r.name=r.platform==="自有券"?"自有优惠券":r.platform+"团购券";
 if(r.unverified){
  r.pending=true;r.status="待人工确认";
  r.reason="平台接口未接通，这张券没法自动查真伪。先在平台后台核对券码和金额，核对无误再勾选确认核销";
  return r}
 if(!(r.amount>0)){
  r.pending=true;r.status="待确认金额";
  r.reason="已扫到券码，填这张券的券面抵扣金额，点确认核销";
  return r}
 r.ok=true;r.status="可核销";r.reason="查券通过";
 return r}
function couponResultHtml(r,ctx){
 var cls=r.ok&&r.status==="已核销"?"ok":r.pending?"pending":"fail";
 var badge=r.status==="已核销"?"b-free":r.pending?"b-pending":"b-off";
 var h='<div class="coupon-result '+cls+'"><div class="row">'
  +"<b>"+esc(r.platform)+" · "+esc(r.name||"券")+"</b>"
  +'<span class="grow"></span><span class="badge '+badge+'">'+esc(r.status)+"</span></div>"
  +'<div class="muted" style="margin-top:4px">券码 '+esc(r.code)
  +(r.amount>0?" · 金额 "+money(r.amount):"")
  +(r.threshold?" · 满 "+money(r.threshold)+" 可用":"")
  +" · "+esc(r.source)+"</div>"
  +'<div style="margin-top:4px">'+esc(r.reason)+"</div>";
 if(r.pending)
  h+='<div class="row" style="margin-top:10px">'
   +'<input id="coupon-pending-amt" type="number" min="0" step="0.01" '
   +'placeholder="券面抵扣金额（元）" style="width:200px" aria-label="券面抵扣金额"'
   +(r.amount>0?' value="'+r.amount+'"':"")+'>'
   +(r.unverified?'<label class="switch"><input type="checkbox" id="coupon-manual-ok"> 已在平台后台核对券码无误</label>':"")
   +'<button class="btn teal big" data-act="coupon-confirm" data-ctx="'+ctx
   +'">确认核销</button></div>';
 if(r.platform!=="自有券")
  h+='<div class="muted" style="margin-top:6px;font-size:13px">平台券还没接'
   +esc(r.platform)+'接口，金额按券面确认、记录保存在本机，平台后台核销状态以平台为准。</div>';
 return h+"</div>"}
function couponShowResult(r,ctx){
 var el=$(ctx==="marketing"?"#tg-result":"#co-coupon-result");
 if(el)el.innerHTML=couponResultHtml(r,ctx);
 var inp=$("#coupon-pending-amt");if(inp)inp.focus()}
function couponRecord(r){
 ensureMarketingCfg();
 S.couponVerifyLog.unshift({id:uid("cv"),platform:r.platform,name:r.name,
  code:r.code,amount:r.amount||0,status:r.status,reason:r.reason,
  unverified:!!r.unverified,
  source:r.source,date:localToday(),time:nowT()});
 S.couponVerifyLog=S.couponVerifyLog.slice(0,500)}
function couponFillInputs(r,ctx){
 var codeEl=$(ctx==="marketing"?"#tg-code":"#co-coupon");
 if(codeEl)codeEl.value=r.code;
 var sel=$(ctx==="marketing"?"#tg-platform":"#co-coupon-platform");
 if(sel&&r.platform){
  for(var i=0;i<sel.options.length;i++)
   if(sel.options[i].value===r.platform||sel.options[i].text===r.platform)
    sel.selectedIndex=i}}
function couponRedeem(r,ctx){
 ensureMarketingCfg();
 var _rc=r.memberCoupon?couponMarketCheck(r.memberCoupon,ctx==="checkout"?coMarketTable():null)
  :r.couponTpl?couponMarketCheck(r.couponTpl,ctx==="checkout"?coMarketTable():null):null;
 if(_rc&&!_rc.ok){r.ok=false;r.status="核销失败";
  r.reason="不在可用市别时段："+_rc.reason+"，不能核销";
  couponRecord(r);couponShowResult(r,ctx);
  toast("核销失败："+r.reason);return false}
  if(r.memberCoupon&&r.memberCoupon.used){
   r.ok=false;r.status="核销失败";r.reason="这张会员券已核销，不能重复核销";
   couponRecord(r);couponShowResult(r,ctx);
   toast("核销失败："+r.reason);return false}
  r.status="已核销";
 r.reason=ctx==="checkout"
  ?"核销成功，已抵扣结账金额 "+money(r.amount)
  :"核销成功，抵扣 "+money(r.amount);
 var _mkNow=marketForTable(ctx==="checkout"?coMarketTable():null,nowT());
 S.groupBuyLog.unshift({id:uid("gb"),platform:r.platform,name:r.name,
  code:r.code,amount:r.amount,status:"已核销",source:r.source,
  marketId:_mkNow?_mkNow.id:"",marketName:_mkNow?_mkNow.name:"其他时段",
  unverified:!!r.unverified,
  date:localToday(),time:nowT()});
 S.groupBuyLog=S.groupBuyLog.slice(0,500);
 couponRecord(r);
  if(r.memberCoupon){r.memberCoupon.used=true;
   r.memberCoupon.usedAt=localToday()+" "+nowT();
   r.memberCoupon.usedStoreId=S.currentStoreId||"";
   r.memberCoupon.usedAmt=r.amount||0;
   r.memberCoupon.usedBillId=r.memberCoupon.usedBillId||""}
 if(r.couponTpl)r.couponTpl.used=(r.couponTpl.used||0)+1;
 log("团购核销",r.platform+" "+r.name+" "+r.code+" 抵扣 "+money(r.amount)
  +"（"+r.source+"）");
 if(typeof flushSave==="function")flushSave();else save();
 couponFillInputs(r,ctx);
 if(ctx==="checkout"){
  var amtEl=$("#co-coupon-amt");
  if(amtEl){amtEl.value=r.amount;_coCouponAutoAmt=r.amount}
  coRecalc();couponShowResult(r,ctx)}
 else{render();couponShowResult(r,ctx);
  if(typeof revealId==="function")revealId("mktGroup")}
 toast("验券核销成功，抵扣 "+money(r.amount)+"（"+r.platform+"）")}
function couponVerify(raw,ctx,source){
 couponScanStop();
 var parsed=couponParse(raw);
 var r=couponLookup(parsed,ctx,source);
 couponFillInputs(r,ctx);
 if(r.pending){_couponPending={r:r,ctx:ctx};couponShowResult(r,ctx);
  toast("扫到券码，填券面金额确认核销");return r}
 _couponPending=null;
 if(!r.ok){
  couponRecord(r);
  if(typeof flushSave==="function")flushSave();else save();
  log("验券失败",r.platform+" "+r.code+" "+r.reason);
  if(ctx==="marketing"){render();couponFillInputs(r,ctx);couponShowResult(r,ctx);
   if(typeof revealId==="function")revealId("mktGroup")}
  else couponShowResult(r,ctx);
  toast("核销失败："+r.reason);return r}
 if(ctx==="checkout"&&typeof co!=="undefined"&&co){
  co._pendingCoupon=r;r.status="待结账核销";
  r.reason="查券通过，确认收款成功后自动核销，取消结账券不作废";
  var _ae=$("#co-coupon-amt");
  if(_ae){_ae.value=r.amount;_coCouponAutoAmt=r.amount}
  couponShowResult(r,ctx);coRecalc();
  toast("查券通过，抵扣 "+money(r.amount)+"，确认收款后核销");return r}
 couponRedeem(r,ctx);return r}
function couponVerifyFromInput(ctx,source){
 var el=$(ctx==="marketing"?"#tg-code":"#co-coupon");
 return couponVerify(el?el.value:"",ctx,source||"手动输入")}
function couponGunReady(ctx){
 couponScanStop();
 var el=$(ctx==="marketing"?"#tg-code":"#co-coupon");
 var box=$(ctx==="marketing"?"#tg-scan":"#co-coupon-scan");
 if(box)box.innerHTML='<div class="coupon-result pending">扫码枪已就绪：'
  +"光标已放进券码框，对准客人的券码扫，扫完自动查券核销，不用再点按钮。</div>";
 if(el){el.focus();el.select()}}
function couponScanStart(ctx){
 couponScanStop();
 var box=$(ctx==="marketing"?"#tg-scan":"#co-coupon-scan");
 if(!box)return;
 box.innerHTML='<div style="margin:10px 0">'
  +'<video id="couponScanVideo" class="scan-video" muted playsinline></video>'
  +'<p class="muted" id="couponScanHint">把券的二维码或条码对准摄像头，扫到自动查券核销。</p>'
  +'<div class="row"><input id="couponScanText" class="grow" '
  +'placeholder="扫码枪扫这里，或粘贴/输入券码" aria-label="券码">'
  +'<button class="btn teal big" data-act="coupon-scan-go" data-ctx="'+ctx+'">验券</button>'
  +'<button class="btn" data-act="coupon-scan-close" data-ctx="'+ctx+'">关闭摄像头</button>'
  +"</div></div>";
 var hint=$("#couponScanHint"),vd=$("#couponScanVideo"),inp=$("#couponScanText");
 function noCam(msg){
  if(hint)hint.textContent=msg;
  if(vd)vd.style.display="none";
  if(inp)inp.focus()}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
  ||typeof BarcodeDetector==="undefined"){
  noCam("这台设备没有可用摄像头扫码（或浏览器不支持）：用扫码枪扫券码，或在下面手动输券码验券。");
  return}
 var formats=["qr_code","code_128","code_39","code_93","ean_13","ean_8",
  "upc_a","upc_e","itf","codabar","data_matrix","aztec","pdf417"];
 function startWith(fmts){
  navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}})
  .then(function(stream){
   _couponScanStream=stream;
   if(!document.body.contains(vd)){couponScanStop();return}
   vd.srcObject=stream;vd.play();
   var det;
   try{det=new BarcodeDetector({formats:fmts})}
   catch(e){det=new BarcodeDetector()}
   var tries=0;
   _couponScanIv=setInterval(function(){
    if(!document.body.contains(vd)){couponScanStop();return}
    tries++;
    det.detect(vd).then(function(codes){
     if(codes.length&&codes[0].rawValue){
      var raw=codes[0].rawValue;couponScanStop();
      if(box)box.innerHTML="";
      couponVerify(raw,ctx,"摄像头扫码")}
     else if(tries>150){couponScanStop();
      if(hint)hint.textContent="还没扫到，对准券码再点扫码验券，或用扫码枪/手动输券码。"}
    }).catch(function(){});
   },400);
  }).catch(function(){
   noCam("没拿到摄像头权限：允许摄像头后重试，或用扫码枪扫券码、手动输券码验券。")})}
 if(BarcodeDetector.getSupportedFormats){
  BarcodeDetector.getSupportedFormats().then(function(sup){
   var use=formats.filter(function(f){return sup.indexOf(f)>=0});
   startWith(use.length?use:["qr_code"]);
  }).catch(function(){startWith(["qr_code"])});
 }else startWith(formats)}
document.addEventListener("keydown",function(e){
 if(e.key!=="Enter")return;
 var id=e.target&&e.target.id;
 if(id==="tg-code"){e.preventDefault();couponVerifyFromInput("marketing","扫码枪/回车")}
 else if(id==="co-coupon"){e.preventDefault();couponVerifyFromInput("checkout","扫码枪/回车")}
 else if(id==="couponScanText"){
  e.preventDefault();
  var btn=document.querySelector('[data-act="coupon-scan-go"]');
  couponVerify(e.target.value,btn?btn.getAttribute("data-ctx"):"marketing","扫码枪/回车")}
 else if(id==="coupon-pending-amt"){
  e.preventDefault();
  var cb=document.querySelector('[data-act="coupon-confirm"]');
  if(cb)cb.click()}
});
/* 快餐叫号：正在叫号/待叫号码就在快餐界面点，叫号器链接状态一眼可见 */
function currentCalled(){
 var called=S.queue.filter(function(q){return q.status==="called"});
 called.sort(function(a,b){return (a.calledSeq||0)-(b.calledSeq||0)});
 return called[called.length-1]}
var _fastCallOpen=false;
function fastCallBtnOn(mode){var m=mode||S.store.mode,v=voiceCallCfg().showBtnByMode[m];
 return v===undefined?(m==="快餐"||m==="奶茶"||m==="咖啡"):!!v}
function showFastCallBtn(){return fastCallBtnOn()}
function setFastCallBtn(on){voiceCallCfg().showBtnByMode[S.store.mode]=!!on;
 if(!on)_fastCallOpen=false;save();toast(S.store.mode+(on?"叫号按钮已显示":"叫号按钮已隐藏"))}
function fastCallBtnHtml(){
 if(!showFastCallBtn())return "";
 var cur=currentCalled();
 var waiting=S.queue.filter(function(q){return q.status==="waiting"});
 var lab=cur?"叫号 · "+cur.num+" 号":waiting.length?"叫号 · 待叫 "+waiting.length:"叫号";
 return '<button class="btn big" data-act="fast-call-open" style="background:#16a34a;color:#fff;border-color:#15803d;font-size:18px;font-weight:800;padding:12px 26px">'+lab+'</button>'}
function fastCallDrawerHtml(){
 if(!_fastCallOpen||!showFastCallBtn())return "";
 return '<div data-act="fast-call-close" style="position:fixed;inset:0;background:rgba(20,18,12,.45);z-index:900"></div>'
  +'<div style="position:fixed;top:0;right:0;bottom:0;width:min(430px,94vw);z-index:901;background:var(--bg,#f5efe6);box-shadow:-8px 0 28px rgba(0,0,0,.25);padding:16px;overflow-y:auto">'
  +'<div class="row" style="align-items:center;margin-bottom:12px"><b style="font-size:18px">'+fastLabel()+'叫号</b><span class="grow"></span>'
  +'<button class="btn" data-act="fast-call-close">关闭 ✕</button></div>'
  +fastCallHtml()
  +'</div>'}
function fastCallHtml(){
 var cl=ensureDevices().caller;
 var waiting=S.queue.filter(function(q){return q.status==="waiting"});
 var passed=S.queue.filter(function(q){return q.status==="passed"});
 var cur=currentCalled();
 var nxt=waiting[0];
 var h='<div style="padding:14px 16px;border:1.5px solid #c9a86a;box-shadow:0 0 0 2px #fff;border-radius:14px">'
  +'<div class="row" style="align-items:center"><b style="font-size:18px">叫号</b>'
  +(cl.on&&callerVerified()
     ?'<span class="badge b-free">叫号器已链接 · '+esc(cl.conn)+'</span>'
     :cl.on?'<span class="badge b-busy">已保存叫号器设置 · 系统语音</span>'
           :'<span class="badge b-busy">叫号器未链接 · 系统语音</span>')
  +'</div>'
  +'<div style="text-align:center;padding:10px 0 4px"><div class="muted">正在叫号</div>'
  +'<div style="font-size:56px;font-weight:800;line-height:1.15">'+(cur?cur.num+" 号":"—")+'</div>'
  +(cur&&cur.name?'<div style="font-size:16px;font-weight:700">'+esc(cur.name)+'</div>':"")
  +'</div>'
  +'<div class="row" style="align-items:center;margin-top:6px;flex-wrap:nowrap"><span class="muted" style="white-space:nowrap">下一号</span>'
  +'<b style="font-size:20px;white-space:nowrap">'+(nxt?nxt.num+" 号"+(nxt.name?" · "+esc(nxt.name):""):"—")+'</b>'
  +'<span class="grow"></span>'
  +(nxt?'<button class="btn pri big" data-mact="call-next" style="white-space:nowrap;flex:none">叫下一个</button>':'<span class="muted">暂无待叫号码</span>')
  +'</div>'
  +'<div class="row" style="margin-top:10px;flex-wrap:nowrap">'
  +(cur
    ?'<button class="btn teal big grow" data-act="recall" data-num="'+cur.num+'" style="flex:1 1 0;min-width:0">重叫</button>'
     +'<button class="btn big grow" data-act="pass-num" data-num="'+cur.num+'" style="flex:1 1 0;min-width:0">过号</button>'
     +'<button class="btn pri big grow" data-act="done-num" data-num="'+cur.num+'" style="flex:1 1 0;min-width:0">已取餐</button>'
    :'<button class="btn big grow" disabled style="flex:1 1 0;min-width:0">重叫</button>'
     +'<button class="btn big grow" disabled style="flex:1 1 0;min-width:0">过号</button>'
     +'<button class="btn big grow" disabled style="flex:1 1 0;min-width:0">已取餐</button>')
  +'</div>';
 if(waiting.length>1)h+='<div class="row" style="margin-top:10px"><span class="muted">待叫</span>'
  +waiting.slice(1).map(function(q){
    return '<button class="btn" data-act="call-num" data-num="'+q.num
     +'">叫 '+q.num+" 号"+(q.name?" · "+esc(q.name):"")+"</button>"}).join("")+"</div>";
 if(passed.length)h+='<div class="row" style="margin-top:10px"><span class="muted">过号</span>'
  +passed.map(function(q){
    return '<button class="btn" data-act="call-num" data-num="'+q.num
     +'">重叫 '+q.num+" 号"+(q.name?" · "+esc(q.name):"")+"</button>"}).join("")+"</div>";
 h+='<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700;padding:6px 2px">设置</summary>'
  +'<div class="row" style="margin-top:8px"><button class="btn" data-act="go-caller">叫号器设置</button></div>'
  +callScanHtml()
  +'</details>';
 return h+"</div>"}
function vCall(){
 var waiting=S.queue.filter(function(q){return q.status==="waiting"});
 var cur=currentCalled();
 var _fastMode=["快餐","奶茶","咖啡","零售"].indexOf(S.store.mode||"")>=0;
 var h='<div class="row" style="margin-bottom:12px">'
  +(_fastMode?'<button class="btn" data-act="go" data-v="fast">← 返回'+fastLabel()+'</button>'
    :'<button class="btn" data-act="go" data-v="biz">← 返回桌台</button>')
  +'<b style="font-size:16px">等位</b></div>'
  +waitCallHtml()
  +'<div class="card"><h3>扫制作单叫号</h3>'+callScanHtml()+'</div>'
  +'<div class="card" style="text-align:center;padding:28px"><div class="muted">正在叫号</div>'
  +'<div class="callnum">'+(cur?cur.num+" 号":"—")+'</div>'
  +(cur?'<div class="row" style="justify-content:center"><button class="btn teal big" data-act="recall" data-num="'+cur.num+'">重叫</button>'
    +'<button class="btn big" data-act="pass-num" data-num="'+cur.num+'">过号</button>'
    +'<button class="btn pri big" data-act="done-num" data-num="'+cur.num+'">已取餐</button></div>':"")
  +"</div>";
 h+='<div class="card"><h3>待叫号码（'+waiting.length+'）</h3>'
  +(waiting.length?'<div class="row">'+waiting.map(function(q){
     return '<button class="btn big" data-act="call-num" data-num="'+q.num+'">叫 '+q.num+" 号</button>"}).join("")+"</div>"
    :'<div class="muted">暂无待叫号码</div>')+"</div>";
 var passed=S.queue.filter(function(q){return q.status==="passed"});
 if(passed.length)h+='<div class="card"><h3>过号</h3><div class="row">'+passed.map(function(q){
  return '<button class="btn" data-act="call-num" data-num="'+q.num+'">重叫 '+q.num+" 号</button>"}).join("")+"</div></div>";
 return h;
}
