/* ---------- 第2批：套餐分步选配 ---------- */
var _fc2Combo=null;
function fc2ComboGroups(d){
 return (Array.isArray(d.comboGroups)?d.comboGroups:[])
  .filter(function(g){return g&&Array.isArray(g.options)&&g.options.length})}
function fc2OptDish(o){return o.dishId?dishById(o.dishId):null}
function fc2OptName(o){var d=fc2OptDish(o);return d?d.name:(o.name||"")}
function fc2OptSold(o){var d=fc2OptDish(o);return !!(d&&d.soldout)}
function fc2ComboOpen(d){
 var groups=fc2ComboGroups(d);
 _fc2Combo={dishId:d.id,qty:1,sel:{}};
 groups.forEach(function(g,gi){
  _fc2Combo.sel[gi]=[];
  g.options.forEach(function(o,oi){
   if(o.def&&!fc2OptSold(o))_fc2Combo.sel[gi].push(oi)});
  if(g.required&&!g.multi&&!_fc2Combo.sel[gi].length){
   for(var oi=0;oi<g.options.length;oi++)
    if(!fc2OptSold(g.options[oi])){_fc2Combo.sel[gi]=[oi];break}}
 });
 fc2ComboRender()}
function fc2ComboCalc(){
 var d=dishById(_fc2Combo.dishId),groups=fc2ComboGroups(d);
 var delta=0,missing=[],children=[],summary=[];
 groups.forEach(function(g,gi){
  var sel=_fc2Combo.sel[gi]||[];
  if(g.required&&!sel.length)missing.push(g.name);
  sel.forEach(function(oi){
   var o=g.options[oi];if(!o)return;
   delta+=+o.delta||0;
   var od=fc2OptDish(o);
   children.push({dishId:o.dishId||"",name:fc2OptName(o),qty:1,
    priceDelta:+o.delta||0,group:g.name,station:fc2StationOf(od)});
   summary.push(fc2OptName(o))})});
 return{d:d,groups:groups,delta:fc2R2(delta),missing:missing,
  children:children,summary:summary,
  unit:fc2R2(d.price+delta),total:fc2R2((d.price+delta)*_fc2Combo.qty)}}
function fc2ComboRender(){
 if(!_fc2Combo)return;
 var c=fc2ComboCalc(),d=c.d;
 var h="<h2>"+esc(d.name)+"</h2>"
  +(safeQr(d.img)?'<img src="'+esc(safeQr(d.img))+'" alt="'+esc(d.name)
   +'" style="width:100%;height:150px;object-fit:cover;border-radius:14px;margin-bottom:12px">':"");
 c.groups.forEach(function(g,gi){
  h+='<div class="fc2-group"><div class="row" style="align-items:center"><b>'
   +esc(g.name)+'</b>'+(g.required?'<span class="badge b-busy">必选</span>'
   :'<span class="badge b-free">可选</span>')
   +(g.multi?'<span class="muted">可多选</span>':"")+'</div>'
   +'<div class="fc2-opts">'
   +g.options.map(function(o,oi){
    var on=(_fc2Combo.sel[gi]||[]).indexOf(oi)>=0,sold=fc2OptSold(o);
    return '<button class="fc2-opt'+(on?" on":"")+'" data-fc2-act="combo-opt"'
     +' data-g="'+gi+'" data-o="'+oi+'"'+(sold?" disabled":"")+'>'
     +'<span>'+esc(fc2OptName(o))+'</span>'
     +'<span class="fc2-opt-delta">'+(sold?"已售罄":
       (+o.delta>0?"＋"+money(o.delta):+o.delta<0?"－"+money(-o.delta):"含"))
     +'</span></button>'}).join("")
   +'</div></div>'});
 h+=fc2AddOnStripHtml("combo");
 h+='<div class="row" style="align-items:center;margin-top:12px">'
  +'<span>数量</span><button class="btn big" data-fc2-act="combo-qty" data-d="-1">−</button>'
  +'<b style="font-size:20px;min-width:36px;text-align:center">'+_fc2Combo.qty+'</b>'
  +'<button class="btn big" data-fc2-act="combo-qty" data-d="1">＋</button>'
  +'<span class="grow"></span><span class="muted">'+esc(c.summary.join(" · "))+'</span></div>'
  +(c.missing.length?'<div class="fc2-missing">请选择：'+esc(c.missing.join("、"))+'</div>':"")
  +'<div class="foot"><button class="btn" data-fc2-act="combo-cfg">配置选配组</button>'
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-fc2-act="combo-add"'
  +(c.missing.length?" disabled":"")+'>加入订单 '+money(c.total)+'</button></div>';
 showModal(h,true)}
function fc2ComboAdd(){
 var c=fc2ComboCalc();
 if(c.missing.length){toast("请选择："+c.missing.join("、"));return}
 var note=c.children.map(function(x){return x.group+"："+x.name}).join("；");
 S.fastCart.push({key:uid("i"),dishId:c.d.id,name:c.d.name,
  price:c.unit,basePrice:c.d.price,priceLabel:"套餐选配",
  qty:_fc2Combo.qty,note:note,status:"new",weight:0,
  children:c.children,comboCfg:true});
 _fc2Combo=null;save();closeModal();render();
 toast(c.d.name+" 已加入，合计 "+money(orderTotal(S.fastCart)))}
/* 旧套餐（未配选配组）：快餐下线随机配菜，固定内容入单 + 配置入口 */
function fc2ComboLegacy(d){
 var fixed=(d.comboFixed||[]).map(function(id){return dishById(id)}).filter(Boolean);
 var items=(d.comboItems||[]).map(function(id){return dishById(id)}).filter(Boolean);
 showModal("<h2>"+esc(d.name)+"</h2>"
  +'<div class="card"><b>套餐明细</b>'
  +(items.length?items.map(function(x){
    return '<div class="row" style="padding:4px 0"><span class="grow" style="font-size:16px">'
     +esc(x.name)+'</span><span>x1</span></div>'}).join(""):"")
  +(d.combo?String(d.combo).split(/[；;]/).map(function(seg){
    return seg.trim()?'<div class="row" style="padding:4px 0"><span class="grow" style="font-size:16px">'
     +esc(seg.trim())+'</span></div>':""}).join(""):"")
  +(fixed.length?'<div class="muted" style="margin-top:6px">固定配菜：'
    +esc(fixed.map(function(x){return x.name}).join("、"))+'</div>':"")
  +(!items.length&&!d.combo&&!fixed.length
    ?'<div style="margin-top:6px">按套餐内容出餐</div>':"")
  +'</div>'
  +'<label class="f"><span>备注</span><input id="fc2-combo-note" placeholder=""></label>'
  +'<div class="foot"><button class="btn" data-fc2-act="combo-cfg" data-id="'+d.id+'">配置选配组</button>'
  +'<span class="grow"></span><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-fc2-act="combo-legacy-add" data-id="'+d.id+'">加入订单 '
  +money(d.price)+'</button></div>',true)}
/* 选配组编辑（最小版：主品/小食/饮料/加购 四组，勾选+差价+默认） */
function fc2ComboCfgOpen(dishId){
 var d=dishById(dishId);if(!d)return;
 var cur={};
 fc2ComboGroups(d).forEach(function(g){
  g.options.forEach(function(o){if(o.dishId)cur[o.dishId]=
   {group:g.name,delta:o.delta||0,def:!!o.def}})});
 var list=S.dishes.filter(function(x){
  return x.id!==d.id&&!x.combo&&(FAST_CATS.indexOf(x.cat)>=0
   ||(d.comboItems||[]).indexOf(x.id)>=0)}).slice(0,80);
 var gn=["主品","小食","饮料","加购"];
 showModal("<h2>配置选配组 · "+esc(d.name)+"</h2>"
  +'<div class="muted" style="margin-bottom:8px">主品/小食/饮料为必选单选，加购为可选多选；差价为在套餐价上加收。</div>'
  +'<div style="max-height:52vh;overflow-y:auto">'
  +list.map(function(x){
   var c=cur[x.id]||{};
   return '<div class="row fc2-cfg-row" data-dish="'+x.id+'" style="align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #eee3cd">'
    +'<span class="grow"><b>'+esc(x.name)+'</b> <span class="muted">'+esc(x.cat)
    +' '+money(x.price)+'</span></span>'
    +'<select class="fc2-cfg-g" aria-label="'+esc(x.name)+'分组">'
    +'<option value="">不选</option>'
    +gn.map(function(g){return '<option'+(c.group===g?" selected":"")+'>'+g+'</option>'}).join("")
    +'</select>'
    +'<label>差价<input class="fc2-cfg-d" type="number" step="0.5" value="'+(c.delta||0)
    +'" style="width:76px"></label>'
    +'<label><input class="fc2-cfg-def" type="checkbox"'+(c.def?" checked":"")+'>默认</label>'
    +'</div>'}).join("")
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-fc2-act="combo-cfg-save" data-id="'+d.id+'">保存选配组</button></div>',true)}
function fc2ComboCfgSave(dishId){
 var d=dishById(dishId);if(!d)return;
 var gn=["主品","小食","饮料","加购"],groups={};
 gn.forEach(function(g){groups[g]={name:g,required:g!=="加购",
  multi:g==="加购",options:[]}});
 document.querySelectorAll(".fc2-cfg-row").forEach(function(row){
  var g=row.querySelector(".fc2-cfg-g").value;if(!g)return;
  groups[g].options.push({dishId:row.getAttribute("data-dish"),
   delta:parseFloat(row.querySelector(".fc2-cfg-d").value)||0,
   def:row.querySelector(".fc2-cfg-def").checked})});
 d.comboGroups=gn.map(function(g){return groups[g]})
  .filter(function(g){return g.options.length});
 save();toast(d.name+" 选配组已保存（"+d.comboGroups.length+" 组）");
 if(d.comboGroups.length)fc2ComboOpen(d);else fc2ComboLegacy(d)}

/* ---------- 第3批：会员条 ---------- */
function fc2Member(){return S.fastMemberId?memberById(S.fastMemberId):null}
function fc2MemBarHtml(){
 var m=fc2Member();
 if(m){
  var saveAmt=(typeof memberPriceSave==="function")?memberPriceSave(S.fastCart||[],m):0;
  var pts=Math.floor(orderTotal(S.fastCart||[]));
  return '<div class="fc2-mem"><div class="row" style="align-items:center">'
   +'<span class="mem-tag">会员</span><b>'+esc(m.name)+'</b>'
   +'<span class="badge b-res">'+esc(m.level||"")+'</span>'
   +'<span class="muted">'+esc(maskPhone(m.phone||""))+' · 余额 '+money(m.balance||0)
   +' · 积分 '+(m.points||0)+'</span><span class="grow"></span>'
   +'<button class="btn" data-fc2-act="mem-clear">取消</button></div>'
   +(saveAmt>0||pts>0?'<div class="muted" style="margin-top:4px">会员价预计省 '
     +money(saveAmt)+' · 预计积分 +'+pts+'（结账时结算）</div>':"")
   +'</div>'}
 return '<div class="fc2-mem"><div class="row" style="align-items:center">'
  +'<span class="mem-tag">会员</span>'
  +'<input class="grow" inputmode="tel" autocomplete="off" placeholder="手机号 / 卡号绑会员"'
  +' aria-label="手机号搜索会员" oninput="fc2MemInput(this.value)">'
  +'</div><div id="fc2MemRes"></div></div>'}
window.fc2MemInput=function(v){
 var box=document.getElementById("fc2MemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-fc2-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};

/* ---------- 点单屏装饰（render 后注入，只快餐） ---------- */
function fc2Decorate(){
 if(!fc2On()||typeof view==="undefined"||view!=="fast")return;
 fc2EnsureDay();
 if(!(S.fastCart||[]).length)_fc2StripClosed=false;
 /* 打包 → 外带 */
 document.querySelectorAll('[data-act="fast-type"]').forEach(function(b){
  if(b.getAttribute("data-t")==="打包"){
   b.setAttribute("data-t","外带");b.textContent="外带"}
  b.classList.toggle("pri",b.getAttribute("data-t")===fc2Type())});
 var card=document.querySelector("#view .card.cart");
 if(!card||card.querySelector(".fc2-mem"))return;
 var h3=card.querySelector("h3");
 var mem=document.createElement("div");mem.innerHTML=fc2MemBarHtml();
 var memEl=mem.firstChild;
 if(h3&&h3.nextSibling)card.insertBefore(memEl,h3.nextSibling);
 else card.appendChild(memEl);
 /* 子项展开 + 会员价行 */
 var rows=card.querySelectorAll(".cart-item"),m=fc2Member();
 rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  if(it.children&&it.children.length){
   row.classList.add("fc2-has-children");
   nm.querySelectorAll(".muted").forEach(function(md){
    if(it.note&&md.textContent===it.note)md.style.display="none"});
   var cd=document.createElement("div");cd.className="fc2-children";
   cd.innerHTML=it.children.map(function(ch){
    return '<span class="fc2-child">└ '+esc(ch.group?ch.group+"：":"")
     +esc(ch.name)+(ch.priceDelta>0?' <span class="muted">＋'+money(ch.priceDelta)
     +'</span>':"")+'</span>'}).join("");
   row.appendChild(cd)}
  if(it.addOn){var ab=document.createElement("span");
   ab.className="badge b-res";ab.textContent="加购";nm.appendChild(ab)}
  if(m){var d=dishById(it.dishId);
   if(d&&d.member!=null&&d.member<it.price){
    var mp=document.createElement("div");mp.className="muted";
    mp.textContent="会员价 "+money(d.member);nm.appendChild(mp)}}
 });
 /* 加购条 + 打包费行：插到合计行前 */
 var totalRow=null;
 card.querySelectorAll(":scope > .row").forEach(function(r){
  if(!totalRow&&r.textContent.indexOf("合计")>=0)totalRow=r});
 var pack=fc2PackFee(S.fastCart||[]);
 var inject="";
 if(!_fc2StripClosed)inject+=fc2AddOnStripHtml("cart");
 if(fc2Type()!=="堂食"&&(S.fastCart||[]).length)
  inject+='<div class="row fc2-packrow"><span>'+fc2Type()+'打包费</span>'
   +'<span class="grow"></span><span class="money">'+money(pack)+'</span></div>'
   +(pack>0?'<div class="row"><span>应收预估（含打包费）</span><span class="grow"></span>'
     +'<b class="money">'+money(fc2R2(orderTotal(S.fastCart||[])+pack))+'</b></div>':"");
 if(inject){
  var wrap=document.createElement("div");wrap.innerHTML=inject;
  while(wrap.firstChild){
   if(totalRow)card.insertBefore(wrap.firstChild,totalRow);
   else card.appendChild(wrap.firstChild)}}
 /* 底部功能：取餐屏 / 退单直达 / 规则 */
 var foot=document.createElement("div");foot.className="fc2-foot";
 var c=fc2Cfg();
 foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-fc2-act="screen-open">取餐屏</button>'
  +'<button class="btn big" data-fc2-act="void-open">退单 · 输取餐号</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">快餐规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px">'
  +'<label>打包费 <select id="fc2-pack-mode">'
  +[["perItem","外带按菜品打包费"],["perOrder","外带每单 "+money(c.packFeePerOrder)],
    ["none","免收"]].map(function(o){
    return '<option value="'+o[0]+'"'+(c.packMode===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")
  +'</select></label>'
  +'<label><input type="checkbox" id="fc2-station-print"'+(c.stationPrint?" checked":"")
  +'> 分档打印制作单</label>'
  +'<label><input type="checkbox" id="fc2-addon-on"'+(c.addOnOn?" checked":"")
  +'> 加购推荐</label>'
  +'<button class="btn" data-fc2-act="cfg-save">保存规则</button></div>'
  +'<div class="muted" style="margin-top:6px">取餐号每日重置 · 外带号带「外」 · KDS未接通，出餐状态在叫号面板维护</div>'
  +'</details>';
 card.appendChild(foot)}

