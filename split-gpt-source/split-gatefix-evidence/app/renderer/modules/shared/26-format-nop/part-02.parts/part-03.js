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
