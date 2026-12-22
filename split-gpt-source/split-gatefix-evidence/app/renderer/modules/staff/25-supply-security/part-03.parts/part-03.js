(function(){
var css=document.createElement("style");css.textContent=
".orderwrap{grid-template-columns:1fr 420px!important;gap:16px}"
+".order-side,.card.cart{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto}"
+".cats{position:sticky;top:0;z-index:5;background:var(--bg,#fff);padding:10px 0}"
+".cats button{min-height:48px;padding:10px 20px;font-size:16px}"
+".dishes{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important;gap:12px}"
+".dish{min-height:104px;padding:var(--dish-pad,16px)!important}.dish b{font-size:var(--dish-font,17px)!important}"
+".dish .money,.table-card .money{font-variant-numeric:tabular-nums;font-weight:800}"
+".table-card{padding:16px!important}.table-card .shape{width:48px!important;height:48px!important}"
+"body.bizmode .btn{min-height:50px;font-size:16px}body.bizmode .btn.big{min-height:58px;font-size:18px}"
+".cart-item .mini,.qty button{min-width:44px;min-height:44px}"
+".neon-legend{display:none!important}"
+"#mask .foot{position:sticky;bottom:0;background:inherit;padding:12px 0;z-index:3}"
+"@media(max-width:1100px){.orderwrap{grid-template-columns:1fr!important}.order-side,.card.cart{position:static;max-height:none}}";
document.head.appendChild(css);
function G2(){if(!S.gap2)S.gap2={};var g=S.gap2;
 g.cfg=g.cfg||{perCapitaWarn:150,blindShift:false,rounding:"none",seatFeeName:"餐位费",reserveRemindH:2,reserveKeepMin:30,reserveConflictMin:30,mode:"正餐",myTables:""};
 ["mustOrder","banquet","locks","codes","shopCards","giftPacks","reasons","splitTables","transferDish","cold","marinate","fixedPrice","blindRecords","freezeRecords"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.credit=g.credit||{};return g}
var tab2="must";
function gv(id){var e=document.getElementById(id);return e?e.value.trim():""}
function gn(id){return parseFloat(gv(id))||0}
function row(c){return "<tr>"+c.map(function(x){return "<td>"+x+"</td>"}).join("")+"</tr>"}
function tbl(h,r){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+h.map(function(x){return "<th>"+x+"</th>"}).join("")+"</tr></thead><tbody>"+(r||row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"}
function del(k,i){return '<button class="btn mini danger" data-gap2act="del" data-k="'+k+'" data-i="'+i+'">删</button>'}
function inp(id,ph,type){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" style="min-height:44px">'}
function html2(only){
 var g=G2(),c=g.cfg;
 var tabs=[["must","开台必点·餐标"],["warn","人均提醒·预约参数"],["lock","锁台"],["code","暗号口令"],["card","购物卡·礼品包"],["reason","原因字典"],["mode","业态一键模式"],["round","零头处理"],["credit","排队信用值"],["split","转菜"],["cold","冷柜·腌制台账"],["fixed","固价菜"],["hot","常点菜"]];
 var _only=only&&only.length?only:null,_savedTab=tab2;if(_only){tabs=tabs.filter(function(t){return _only.indexOf(t[0])>=0});if(_only.indexOf(tab2)<0)tab2=_only[0]}var h='<div class="card" id="gap2Panel'+(_only?"-"+tab2:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(_only?tabs.map(function(t){return t[1]}).join(" · "):"手册细功能")+'</b></div>'
  +(_only&&tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+tabs.map(function(t){
   return '<button class="btn'+(tab2===t[0]?" pri":"")+'" data-gap2act="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>');
 if(tab2==="must"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-m-area","区域(空=全部)")+'<select id="g2-m-per"><option>每桌一份</option><option>每人一份</option></select>'
   +inp("g2-m-dish","必点菜(多选一用/分隔)")+'<button class="btn pri" data-gap2act="add" data-k="mustOrder">加必点规则</button></div>'
   +tbl(["区域","方式","必点菜",""],g.mustOrder.map(function(x,i){return row([esc(x.area||"全部"),esc(x.per),esc(x.dish),del("mustOrder",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-b-price","餐标/人","number")+inp("g2-b-dishes","排菜方案")
   +'<button class="btn pri" data-gap2act="add" data-k="banquet">加餐标方案</button></div>'
   +tbl(["餐标","排菜方案",""],g.banquet.map(function(x,i){return row([""+x.price+"/人",esc(x.dishes),del("banquet",i)])}).join(""));
 }else if(tab2==="warn"){
  h+='<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">'
   +'<label>人均消费提醒阈值<input id="g2-w-cap" type="number" value="'+c.perCapitaWarn+'"></label>'
   +'<label>餐位费名称<input id="g2-w-seat" value="'+esc(c.seatFeeName)+'"></label>'
   +'<label>预约提醒提前(小时)<input id="g2-w-rh" type="number" value="'+c.reserveRemindH+'"></label>'
   +'<label>逾期保留(分钟)<input id="g2-w-keep" type="number" value="'+c.reserveKeepMin+'"></label>'
   +'<label>逾期冲突提醒(分钟)<input id="g2-w-conf" type="number" value="'+c.reserveConflictMin+'"></label>'
   +'<button class="btn pri big" data-gap2act="warn-save">保存</button></div>';
 }else if(tab2==="lock"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-l-table","桌号")+inp("g2-l-by","锁台员工")
   +'<button class="btn pri" data-gap2act="add" data-k="locks">锁台</button>'
   +'</div>'
   +tbl(["桌号","锁台员工","时间",""],g.locks.map(function(x,i){return row([esc(x.table),esc(x.by),esc(x.date),del("locks",i)])}).join(""))
 }else if(tab2==="code"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-c-code","暗号(2-8字)")+inp("g2-c-dish","解锁菜品")+inp("g2-c-price","暗号价","number")
   +'<button class="btn pri" data-gap2act="add" data-k="codes">加暗号</button></div>'
   +tbl(["暗号","菜品","暗号价",""],g.codes.map(function(x,i){return row([esc(x.code),esc(x.dish),""+x.price,del("codes",i)])}).join(""));
 }else if(tab2==="card"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-s-name","购物卡名")+inp("g2-s-amt","售卡金额","number")+inp("g2-s-cat","限定分类")+inp("g2-s-disc","分类折扣(8=8折)","number")
   +'<button class="btn pri" data-gap2act="add" data-k="shopCards">加购物卡</button></div>'
   +tbl(["购物卡","金额","限定分类","折扣",""],g.shopCards.map(function(x,i){return row([esc(x.name),""+x.amt,esc(x.cat),x.disc+"折",del("shopCards",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-g-name","礼品包名")+inp("g2-g-items","内容(积分/余额/券/次卡)")
   +'<button class="btn pri" data-gap2act="add" data-k="giftPacks">加礼品包</button></div>'
   +tbl(["礼品包","内容",""],g.giftPacks.map(function(x,i){return row([esc(x.name),esc(x.items),del("giftPacks",i)])}).join(""));
 }else if(tab2==="reason"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="g2-r-type"><option>退菜原因</option><option>赠菜原因</option><option>反结账原因</option><option>打折原因</option><option>报损原因</option></select>'
   +inp("g2-r-text","原因短语")+'<button class="btn pri" data-gap2act="add" data-k="reasons">加原因</button></div>'
   +tbl(["类型","原因",""],g.reasons.map(function(x,i){return row([esc(x.type),esc(x.text),del("reasons",i)])}).join(""));
 }else if(tab2==="mode"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+["正餐","快餐","酒吧","茶饮","火锅","烧烤","烘焙","零售"].map(function(m){
   return '<button class="btn big'+(c.mode===m?" pri":"")+'" data-gap2act="mode" data-v="'+m+'">'+m+'模式</button>'}).join("")+'</div>'
   +'<p>当前业态：<b>'+esc(c.mode)+'</b>（切换自动配开关：快餐开快速结账，酒吧开存酒计时，正餐开桌台预结）</p>';
 }else if(tab2==="round"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+[["none","不处理"],["down1","抹零到元"],["down01","抹零到角"],["round1","四舍五入到元"],["round01","四舍五入到角"]].map(function(m){
   return '<button class="btn big'+(c.rounding===m[0]?" pri":"")+'" data-gap2act="round" data-v="'+m[0]+'">'+m[1]+'</button>'}).join("")+'</div>';
 }else if(tab2==="credit"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-cr-phone","手机号")
   +'<button class="btn pri" data-gap2act="credit" data-v="2">就餐+2</button><button class="btn" data-gap2act="credit" data-v="-2">过号-2</button></div>'
   +tbl(["手机号","信用值","取号限制"],Object.keys(g.credit).map(function(p){
    return row([esc(p),g.credit[p],g.credit[p]<=0?"只能现场取号":"可远程取号"])}).join(""));
 }else if(tab2==="split"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-td-dish","菜品")+inp("g2-td-from","原桌")+inp("g2-td-to","转到桌")
   +'<button class="btn pri" data-gap2act="add" data-k="transferDish">登记转菜</button></div>'
   +tbl(["菜品","原桌","转到","时间",""],g.transferDish.map(function(x,i){return row([esc(x.dish),esc(x.from),esc(x.to),esc(x.date),del("transferDish",i)])}).join(""));
 }else if(tab2==="cold"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-co-name","冷柜")+inp("g2-co-temp","温度℃","number")+inp("g2-co-by","记录人")
   +'<button class="btn pri" data-gap2act="add" data-k="cold">记温度</button></div>'
   +tbl(["时间","冷柜","温度","记录人",""],g.cold.map(function(x,i){
    return row([esc(x.date),esc(x.name),'<b style="color:'+(x.temp>8?"red":"inherit")+'">'+x.temp+'℃</b>',esc(x.by),del("cold",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+inp("g2-ma-item","腌制原料")+inp("g2-ma-hours","保质小时","number")
   +'<button class="btn pri" data-gap2act="add" data-k="marinate">记腌制</button></div>'
   +tbl(["腌制时间","原料","到期",""],g.marinate.map(function(x,i){return row([esc(x.date),esc(x.item),esc(x.exp),del("marinate",i)])}).join(""));
 }else if(tab2==="fixed"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+inp("g2-fx-dish","固价菜(不可改价可赠送)")
   +'<button class="btn pri" data-gap2act="add" data-k="fixedPrice">加固价菜</button></div>'
   +tbl(["固价菜",""],g.fixedPrice.map(function(x,i){return row([esc(x),del("fixedPrice",i)])}).join(""));
 }else if(tab2==="hot"){
  var sales={};
  (S.bills||[]).forEach(function(b){(b.items||[]).forEach(function(it){sales[it.name]=(sales[it.name]||0)+(+it.qty||1)})});
  var arr=Object.keys(sales).sort(function(a,b){return sales[b]-sales[a]}).slice(0,20);
  h+=tbl(["常点菜","销量"],arr.map(function(n){return row([esc(n),sales[n]])}).join(""));
 }else if(tab2==="mine"){
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">'
   +pickChecks("g2-my","我负责的桌号",(S.tables||[]).map(function(t){return t.name}),c.myTables,true)
   +'<button class="btn pri big" data-gap2act="mine-save">保存</button></div>';
 }
 var _out=h+"</div>";tab2=_savedTab;return _out;
}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-gap2act]");if(!el)return;
 e.stopPropagation();var act=el.getAttribute("data-gap2act"),g=G2(),today=new Date().toISOString().slice(0,10),now=new Date().toLocaleString("zh-CN",{hour12:false});
 if(act==="tab"){tab2=el.getAttribute("data-v");render();return}
 if(act==="del"){g[el.getAttribute("data-k")].splice(+el.getAttribute("data-i"),1);save();render();return}
 if(act==="warn-save"){g.cfg.perCapitaWarn=gn("g2-w-cap");g.cfg.seatFeeName=gv("g2-w-seat");
  g.cfg.reserveRemindH=Math.min(12,gn("g2-w-rh"));g.cfg.reserveKeepMin=Math.min(240,gn("g2-w-keep"));
  g.cfg.reserveConflictMin=Math.min(240,gn("g2-w-conf"));save();toast("已保存");return}
   +'</div>'
 if(act==="mode"){g.cfg.mode=el.getAttribute("data-v");
  S.settings=S.settings||{};
  if(g.cfg.mode==="快餐"){S.settings.quickPay=true}
  if(g.cfg.mode==="酒吧"){S.settings.wineStore=true;S.settings.timed=true}
  if(g.cfg.mode==="正餐"){S.settings.quickPay=false}
  save();render();toast(g.cfg.mode+"模式已切换");return}
 if(act==="round"){g.cfg.rounding=el.getAttribute("data-v");save();render();toast("零头处理已保存");return}
 if(act==="credit"){var p=gv("g2-cr-phone");if(!p)return toast("填手机号");
  g.credit[p]=Math.max(0,(g.credit[p]==null?10:g.credit[p])+(+el.getAttribute("data-v")));save();render();return}
 if(act==="mine-save"){g.cfg.myTables=gv("g2-my");save();toast("已保存");return}
 if(act==="blind-save"){var _bl=document.getElementById("g2-blind");
  g.cfg.blindShift=_bl?_bl.checked:!g.cfg.blindShift;save();
  toast(g.cfg.blindShift?"盲交已保存：交班只输现金不显明细":"盲交已保存：已关闭盲交");return}
 if(act==="add"){var k=el.getAttribute("data-k"),rec={date:now};
  if(k==="mustOrder")rec={area:gv("g2-m-area"),per:gv("g2-m-per"),dish:gv("g2-m-dish")};
  else if(k==="banquet")rec={price:gn("g2-b-price"),dishes:gv("g2-b-dishes")};
  else if(k==="locks")rec={table:gv("g2-l-table"),by:gv("g2-l-by"),date:now};
  else if(k==="codes")rec={code:gv("g2-c-code"),dish:gv("g2-c-dish"),price:gn("g2-c-price")};
  else if(k==="shopCards")rec={name:gv("g2-s-name"),amt:gn("g2-s-amt"),cat:gv("g2-s-cat"),disc:gn("g2-s-disc")};
  else if(k==="giftPacks")rec={name:gv("g2-g-name"),items:gv("g2-g-items")};
  else if(k==="reasons")rec={type:gv("g2-r-type"),text:gv("g2-r-text")};
  else if(k==="splitTables")rec={table:gv("g2-sp-table"),to:gv("g2-sp-to"),date:now};
  else if(k==="transferDish")rec={dish:gv("g2-td-dish"),from:gv("g2-td-from"),to:gv("g2-td-to"),date:now};
  else if(k==="cold")rec={name:gv("g2-co-name"),temp:gn("g2-co-temp"),by:gv("g2-co-by"),date:now};
  else if(k==="marinate"){var exp=new Date(Date.now()+gn("g2-ma-hours")*36e5);
   rec={item:gv("g2-ma-item"),date:now,exp:exp.toLocaleString("zh-CN",{hour12:false})}}
  else if(k==="fixedPrice"){g.fixedPrice.unshift(gv("g2-fx-dish"));save();render();return}
  else if(k==="freezeRecords"){if(!gv("g2-f-by"))return toast("填交班人");
   rec={date:today,by:gv("g2-f-by"),cash:gn("g2-f-cash"),scope:gv("g2-f-scope")||"仅当前收银员"}}
  g[k].unshift(rec);save();
  if(k==="freezeRecords"){var _fm=document.querySelector('[data-gap2act="add"][data-k="freezeRecords"]');
   if(_fm&&_fm.closest("#mask")){handoverModal();
    toast("冻结账目交班已保存："+rec.by+" · "+rec.cash);return}}
  render();toast("已登记");return}
},true);
var _g2Render=render;
render=function(){_g2Render();
 try{if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){
  var _map={must:"store",warn:"reserve",lock:"",code:"marketing",card:"members",reason:"system",mode:"store",round:"system",credit:"call",split:"",cold:"stock",fixed:"store",hot:"",mine:""};var v=document.getElementById("view");
  if(v)Object.keys(_map).forEach(function(k){if(view==="reserve"&&k==="warn"&&(window._resGroupOpen||"日常预订")!=="预订设置")return;
   if(view==="stock"&&k==="cold"&&window.stockCatNow&&stockCatNow()!=="库存管理")return;if(_map[k]===view&&!document.getElementById("gap2Panel-"+k)){var _rep=v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",html2([k]));else v.insertAdjacentHTML("beforeend",html2([k]))}});
 }if(window._gapPlace)_gapPlace()}catch(e){}};
})();
