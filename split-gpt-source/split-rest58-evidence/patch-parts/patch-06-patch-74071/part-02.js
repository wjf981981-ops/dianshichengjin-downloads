/* ---------- 规格选配（一屏：杯型/温度/糖度必选 + 加料多选） ---------- */
function cfGroups(){
 return [
  {key:"cup",name:"杯型",required:true,multi:false,options:[
   {name:"中杯",delta:0},{name:"大杯",delta:3},{name:"超大杯",delta:6}]},
  {key:"temp",name:"温度",required:true,multi:false,options:[
   {name:"热",delta:0},{name:"温热",delta:0},{name:"正常冰",delta:0},
   {name:"少冰",delta:0},{name:"去冰",delta:0}]},
  {key:"sugar",name:"糖度",required:true,multi:false,options:[
   {name:"无糖",delta:0},{name:"少糖",delta:0},{name:"标准糖",delta:0},
   {name:"多糖",delta:0}]},
  {key:"strength",name:"浓度",required:true,multi:false,options:[
   {name:"标准浓度",delta:0},{name:"加一份浓缩",delta:5},{name:"低因",delta:0}]},
  {key:"milk",name:"奶类",required:true,multi:false,options:[
   {name:"牛奶",delta:0},{name:"燕麦奶",delta:3},{name:"豆奶",delta:3},
   {name:"去奶",delta:0}]},
  {key:"addons",name:"加料",required:false,multi:true,
   options:cfCfg().addons.map(function(a){
    return{name:"加"+a.name,raw:a.name,delta:+a.delta||0,soldout:!!a.soldout}})}
 ]}
var _cfSpec=null;
function cfSpecOpen(dishId,editKey){
 var d=dishById(dishId);if(!d)return;
 var line=editKey?(S.fastCart||[]).filter(function(i){return i.key===editKey})[0]:null;
 var def=cfCfg().defaults||{};
 _cfSpec={dishId:dishId,editKey:editKey||"",qty:line?line.qty:1,
  sel:{cup:line&&line.coffeeSpec?line.coffeeSpec.cup:(def.cup||""),
       temp:line&&line.coffeeSpec?line.coffeeSpec.temp:(def.temp||""),
       sugar:line&&line.coffeeSpec?line.coffeeSpec.sugar:(def.sugar||""),
       strength:line&&line.coffeeSpec?line.coffeeSpec.strength:(def.strength||""),
       milk:line&&line.coffeeSpec?line.coffeeSpec.milk:(def.milk||""),
       addons:line&&line.coffeeSpec?(line.coffeeSpec.addons||[]).slice():[]}};
 cfSpecRender()}
function cfSpecCalc(){
 var d=dishById(_cfSpec.dishId),groups=cfGroups(),delta=0,missing=[],summary=[];
 groups.forEach(function(g){
  var sel=g.multi?(_cfSpec.sel[g.key]||[]):(_cfSpec.sel[g.key]?[_cfSpec.sel[g.key]]:[]);
  if(g.required&&!sel.length)missing.push(g.name);
  sel.forEach(function(n){
   var o=g.options.filter(function(x){return x.name===n})[0];
   if(o){delta+=+o.delta||0;summary.push(o.name)}})});
 return{d:d,groups:groups,delta:cfR2(delta),missing:missing,summary:summary,
  unit:cfR2(d.price+delta),total:cfR2((d.price+delta)*_cfSpec.qty)}}
function cfSpecRender(){
 if(!_cfSpec)return;
 var c=cfSpecCalc(),d=c.d;
 var h="<h2>"+esc(d.name)+"</h2>"
  +'<div class="muted">'+esc(d.cat||"")+" · "+money(d.price)
  +(d.member!=null&&d.member<d.price?" · 会员价 "+money(d.member):"")+"</div>"
  +(d.soldout?'<div class="cf-missing">这杯已售罄（沽清），不能加入</div>':"");
 c.groups.forEach(function(g){
  h+='<div class="cf-group"><div class="row" style="align-items:center"><b>'
   +g.name+'</b>'+(g.required?'<span class="badge b-busy">必选</span>'
   :'<span class="badge b-free">可选</span>')
   +(g.multi?'<span class="muted">可多选</span>':"")+'</div>'
   +'<div class="cf-opts">'
   +g.options.map(function(o){
    var on=g.multi?(_cfSpec.sel[g.key]||[]).indexOf(o.name)>=0
                   :_cfSpec.sel[g.key]===o.name;
    return '<button class="cf-opt'+(on?" on":"")+'" data-cf-act="spec-opt"'
     +' data-g="'+g.key+'" data-n="'+esc(o.name)+'"'
     +(o.soldout?" disabled":"")+'>'
     +'<span>'+esc(o.name)+'</span>'
     +'<span class="cf-opt-delta">'+(o.soldout?"已售罄":
       (+o.delta>0?"＋"+money(o.delta):"含"))+'</span></button>'}).join("")
   +'</div></div>'});
 h+='<div class="row" style="align-items:center;margin-top:12px">'
  +'<span>杯数</span><button class="btn big" data-cf-act="spec-qty" data-d="-1">−</button>'
  +'<b style="font-size:20px;min-width:36px;text-align:center">'+_cfSpec.qty+'</b>'
  +'<button class="btn big" data-cf-act="spec-qty" data-d="1">＋</button>'
  +'<span class="grow"></span><span class="muted">'+esc(c.summary.join(" · "))+'</span></div>'
  +(c.missing.length?'<div class="cf-missing">请选择：'+esc(c.missing.join("、"))+'</div>':"")
  +'<div class="foot"><span class="grow"></span>'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cf-act="spec-add"'
  +((c.missing.length||d.soldout)?" disabled":"")+'>'
  +(_cfSpec.editKey?"保存规格":"加入订单")+" "+money(c.total)+'</button></div>';
 showModal(h,true)}
function cfSpecNote(){var s=_cfSpec.sel;
 return [s.cup,s.temp,s.sugar,s.strength,s.milk].concat(s.addons||[]).filter(Boolean).join(" ")}
function cfSpecAdd(){
 var c=cfSpecCalc();
 if(c.d.soldout){toast(c.d.name+" 已售罄");return}
 if(c.missing.length){toast("请选择："+c.missing.join("、"));return}
 var groups=cfGroups();
 var cupDelta=0,addonDelta=0;
 groups.forEach(function(g){
  var sel=g.multi?(_cfSpec.sel[g.key]||[]):[_cfSpec.sel[g.key]];
  sel.forEach(function(n){var o=g.options.filter(function(x){return x.name===n})[0];
   if(!o)return;
   if(g.key==="cup")cupDelta+=+o.delta||0;
   else addonDelta+=+o.delta||0})});
 var spec={cup:_cfSpec.sel.cup,temp:_cfSpec.sel.temp,sugar:_cfSpec.sel.sugar,
  strength:_cfSpec.sel.strength,milk:_cfSpec.sel.milk,
  addons:(_cfSpec.sel.addons||[]).slice()};
 var note=cfSpecNote();
 if(_cfSpec.editKey){
  var line=(S.fastCart||[]).filter(function(i){return i.key===_cfSpec.editKey})[0];
  if(line){line.price=c.unit;line.qty=_cfSpec.qty;line.note=note;
   line.coffeeSpec=spec;line._cupInPrice=cupDelta;line._addonInPrice=addonDelta;
   line.basePrice=c.d.price}
  _cfSpec=null;save();closeModal();render();toast("规格已改："+note);
  return}
 /* 每杯独立一行：同单多杯不同规格互不合并 */
 S.fastCart.push({key:uid("i"),dishId:c.d.id,name:c.d.name,
  price:c.unit,basePrice:c.d.price,priceLabel:"咖啡规格",
  qty:_cfSpec.qty,note:note,status:"new",weight:0,coffeeSpec:spec,
  _cupInPrice:cupDelta,_addonInPrice:addonDelta});
 _cfSpec=null;save();closeModal();render();
 toast(c.d.name+" 已加入，合计 "+money(orderTotal(S.fastCart)))}

/* ---------- 种子分类一键套用（只补缺失，不覆盖商家数据） ---------- */
var CF_SEED=[
 ["经典咖啡",[["美式咖啡",15],["浓缩咖啡",12],["冷萃咖啡",18],["手冲咖啡",25]]],
 ["奶咖",[["拿铁",18],["卡布奇诺",18],["澳白",20],["摩卡",20],["焦糖玛奇朵",22]]],
 ["特调咖啡",[["椰香拿铁",18],["厚乳拿铁",18],["燕麦拿铁",20],["桂花拿铁",20],["香橙美式",16],["气泡美式",16]]],
 ["非咖啡",[["抹茶拿铁",18],["热可可",16],["柠檬气泡水",12],["鲜榨橙汁",15]]],
 ["轻食甜品",[["可颂",12],["贝果",13],["巴斯克蛋糕",22],["提拉米苏",24]]],
 ["咖啡套餐",[["咖啡可颂套餐",25],["双杯拿铁套餐",32]]]];
function cfSeedPlan(){
 var newCats=[],newDishes=[];
 CF_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="cf-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1]})})});
 return{newCats:newCats,newDishes:newDishes}}
function cfSeedOpen(){
 var p=cfSeedPlan();
 showModal("<h2>一键套用咖啡分类</h2>"
  +'<div class="card"><div>分类：'+CF_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、饮品 <b>'
  +p.newDishes.length+'</b> 杯（示例价，会员价=原价-2，可在店面设置改）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、饮品、价格一律不覆盖、不删除；'
  +'套用后点单页只显示咖啡分类，其他业态菜品数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-cf-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)}
function cfSeedApply(){
 var p=cfSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,d.price-2),cost:Math.round(d.price*0.3*10)/10,
   soldout:false,stock:99})});
 S.coffeeSeeded=true;
 if(typeof fastCat!=="undefined")fastCat="";
 save();closeModal();render();
 toast("咖啡分类已套用：新增分类 "+p.newCats.length+"、饮品 "+p.newDishes.length)}

/* ---------- 会员条 ---------- */
function cfMember(){return S.coffeeMemberId?memberById(S.coffeeMemberId):null}
function cfMemBarHtml(){
 var m=cfMember();
 if(m){
  var saveAmt=(typeof memberPriceSave==="function")?memberPriceSave(S.fastCart||[],m):0;
  var pts=Math.floor(orderTotal(S.fastCart||[]));
  return '<div class="cf-mem"><div class="row" style="align-items:center">'
   +'<span class="mem-tag">会员</span><b>'+esc(m.name)+'</b>'
   +'<span class="badge b-res">'+esc(m.level||"")+'</span>'
   +'<span class="muted">'+esc(maskPhone(m.phone||""))+' · 余额 '+money(m.balance||0)
   +' · 积分 '+(m.points||0)+'</span><span class="grow"></span>'
   +'<button class="btn" data-cf-act="mem-clear">取消</button></div>'
   +(saveAmt>0||pts>0?'<div class="muted" style="margin-top:4px">会员价预计省 '
     +money(saveAmt)+' · 预计积分 +'+pts+'（结账时结算）</div>':"")
   +'</div>'}
 return '<div class="cf-mem"><div class="row" style="align-items:center">'
  +'<span class="mem-tag">会员</span>'
  +'<input class="grow" inputmode="tel" autocomplete="off" placeholder="手机号 / 卡号绑会员"'
  +' aria-label="手机号搜索会员" oninput="cfMemInput(this.value)">'
  +'</div><div id="cfMemRes"></div></div>'}
window.cfMemInput=function(v){
 var box=document.getElementById("cfMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-cf-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};

