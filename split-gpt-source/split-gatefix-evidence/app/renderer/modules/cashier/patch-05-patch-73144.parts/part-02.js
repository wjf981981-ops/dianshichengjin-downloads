/* ---------- 规格选配（一屏：杯型/温度/糖度必选 + 加料多选） ---------- */
function mtGroups(){
 var mc=(typeof modeCfg==="function")?modeCfg():{teaLarge:3};
 return [
  {key:"cup",name:"杯型",required:true,multi:false,options:[
   {name:"中杯",delta:0},{name:"大杯",delta:mc.teaLarge||3},
   {name:"超大杯",delta:(mc.teaLarge||3)*2}]},
  {key:"temp",name:"温度",required:true,multi:false,options:[
   {name:"正常冰",delta:0},{name:"少冰",delta:0},{name:"去冰",delta:0},
   {name:"温热",delta:0},{name:"热饮",delta:0}]},
  {key:"sugar",name:"糖度",required:true,multi:false,options:[
   {name:"全糖",delta:0},{name:"七分糖",delta:0},{name:"五分糖",delta:0},
   {name:"三分糖",delta:0},{name:"无糖",delta:0}]},
  {key:"addons",name:"加料",required:false,multi:true,
   options:mtCfg().addons.map(function(a){
    return{name:"加"+a.name,raw:a.name,delta:+a.delta||0,soldout:!!a.soldout}})}
 ]}
var _mtSpec=null;
function mtSpecOpen(dishId,editKey){
 var d=dishById(dishId);if(!d)return;
 var line=editKey?(S.fastCart||[]).filter(function(i){return i.key===editKey})[0]:null;
 var def=mtCfg().defaults||{};
 _mtSpec={dishId:dishId,editKey:editKey||"",qty:line?line.qty:1,
  sel:{cup:line&&line.milkSpec?line.milkSpec.cup:(def.cup||""),
       temp:line&&line.milkSpec?line.milkSpec.temp:(def.temp||""),
       sugar:line&&line.milkSpec?line.milkSpec.sugar:(def.sugar||""),
       addons:line&&line.milkSpec?(line.milkSpec.addons||[]).slice():[]}};
 mtSpecRender()}
function mtSpecCalc(){
 var d=dishById(_mtSpec.dishId),groups=mtGroups(),delta=0,missing=[],summary=[];
 groups.forEach(function(g){
  var sel=g.multi?(_mtSpec.sel[g.key]||[]):(_mtSpec.sel[g.key]?[_mtSpec.sel[g.key]]:[]);
  if(g.required&&!sel.length)missing.push(g.name);
  sel.forEach(function(n){
   var o=g.options.filter(function(x){return x.name===n})[0];
   if(o){delta+=+o.delta||0;summary.push(o.name)}})});
 return{d:d,groups:groups,delta:mtR2(delta),missing:missing,summary:summary,
  unit:mtR2(d.price+delta),total:mtR2((d.price+delta)*_mtSpec.qty)}}
function mtSpecRender(){
 if(!_mtSpec)return;
 var c=mtSpecCalc(),d=c.d;
 var h="<h2>"+esc(d.name)+"</h2>"
  +'<div class="muted">'+esc(d.cat||"")+" · "+money(d.price)
  +(d.member!=null&&d.member<d.price?" · 会员价 "+money(d.member):"")+"</div>"
  +(d.soldout?'<div class="mt-missing">这杯已售罄（沽清），不能加入</div>':"");
 c.groups.forEach(function(g){
  h+='<div class="mt-group"><div class="row" style="align-items:center"><b>'
   +g.name+'</b>'+(g.required?'<span class="badge b-busy">必选</span>'
   :'<span class="badge b-free">可选</span>')
   +(g.multi?'<span class="muted">可多选</span>':"")+'</div>'
   +'<div class="mt-opts">'
   +g.options.map(function(o){
    var on=g.multi?(_mtSpec.sel[g.key]||[]).indexOf(o.name)>=0
                   :_mtSpec.sel[g.key]===o.name;
    return '<button class="mt-opt'+(on?" on":"")+'" data-mt-act="spec-opt"'
     +' data-g="'+g.key+'" data-n="'+esc(o.name)+'"'
     +(o.soldout?" disabled":"")+'>'
     +'<span>'+esc(o.name)+'</span>'
     +'<span class="mt-opt-delta">'+(o.soldout?"已售罄":
       (+o.delta>0?"＋"+money(o.delta):"含"))+'</span></button>'}).join("")
   +'</div></div>'});
 h+='<div class="row" style="align-items:center;margin-top:12px">'
  +'<span>杯数</span><button class="btn big" data-mt-act="spec-qty" data-d="-1">−</button>'
  +'<b style="font-size:20px;min-width:36px;text-align:center">'+_mtSpec.qty+'</b>'
  +'<button class="btn big" data-mt-act="spec-qty" data-d="1">＋</button>'
  +'<span class="grow"></span><span class="muted">'+esc(c.summary.join(" · "))+'</span></div>'
  +(c.missing.length?'<div class="mt-missing">请选择：'+esc(c.missing.join("、"))+'</div>':"")
  +'<div class="foot"><span class="grow"></span>'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-mt-act="spec-add"'
  +((c.missing.length||d.soldout)?" disabled":"")+'>'
  +(_mtSpec.editKey?"保存规格":"加入订单")+" "+money(c.total)+'</button></div>';
 showModal(h,true)}
function mtSpecNote(){var s=_mtSpec.sel;
 return [s.cup,s.temp,s.sugar].concat(s.addons||[]).filter(Boolean).join(" ")}
function mtSpecAdd(){
 var c=mtSpecCalc();
 if(c.d.soldout){toast(c.d.name+" 已售罄");return}
 if(c.missing.length){toast("请选择："+c.missing.join("、"));return}
 var groups=mtGroups();
 var cupDelta=0,addonDelta=0;
 groups.forEach(function(g){
  var sel=g.multi?(_mtSpec.sel[g.key]||[]):[_mtSpec.sel[g.key]];
  sel.forEach(function(n){var o=g.options.filter(function(x){return x.name===n})[0];
   if(!o)return;
   if(g.key==="cup")cupDelta+=+o.delta||0;
   if(g.key==="addons")addonDelta+=+o.delta||0})});
 var spec={cup:_mtSpec.sel.cup,temp:_mtSpec.sel.temp,sugar:_mtSpec.sel.sugar,
  addons:(_mtSpec.sel.addons||[]).slice()};
 var note=mtSpecNote();
 if(_mtSpec.editKey){
  var line=(S.fastCart||[]).filter(function(i){return i.key===_mtSpec.editKey})[0];
  if(line){line.price=c.unit;line.qty=_mtSpec.qty;line.note=note;
   line.milkSpec=spec;line._cupInPrice=cupDelta;line._addonInPrice=addonDelta;
   line.basePrice=c.d.price}
  _mtSpec=null;save();closeModal();render();toast("规格已改："+note);
  return}
 /* 每杯独立一行：同单多杯不同规格互不合并 */
 S.fastCart.push({key:uid("i"),dishId:c.d.id,name:c.d.name,
  price:c.unit,basePrice:c.d.price,priceLabel:"奶茶规格",
  qty:_mtSpec.qty,note:note,status:"new",weight:0,milkSpec:spec,
  _cupInPrice:cupDelta,_addonInPrice:addonDelta});
 _mtSpec=null;save();closeModal();render();
 toast(c.d.name+" 已加入，合计 "+money(orderTotal(S.fastCart)))}

/* ---------- 种子分类一键套用（只补缺失，不覆盖商家数据） ---------- */
var MT_SEED=[
 ["经典奶茶",[["珍珠奶茶",8],["椰果奶茶",8],["红豆奶茶",9],["布丁奶茶",9],["黑糖珍珠奶茶",12]]],
 ["鲜果茶",[["柠檬水",6],["百香果茶",10],["杨枝甘露",14],["草莓果茶",12],["青提果茶",12]]],
 ["纯茶",[["四季春茶",7],["茉莉绿茶",7],["红茶",6]]],
 ["奶盖茶",[["芝士奶盖红茶",13],["芝士奶盖绿茶",13]]],
 ["冰淇淋",[["冰淇淋",3],["圣代",6]]],
 ["小吃",[["爆米花",6],["薯条",8]]]];
function mtSeedPlan(){
 var newCats=[],newDishes=[];
 MT_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="mt-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1]})})});
 return{newCats:newCats,newDishes:newDishes}}
function mtSeedOpen(){
 var p=mtSeedPlan();
 showModal("<h2>一键套用奶茶分类</h2>"
  +'<div class="card"><div>分类：'+MT_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、饮品 <b>'
  +p.newDishes.length+'</b> 杯（示例价，会员价=原价-1，可在店面设置改）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、饮品、价格一律不覆盖、不删除；'
  +'套用后点单页只显示奶茶分类，其他业态菜品数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-mt-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)}
function mtSeedApply(){
 var p=mtSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,d.price-1),cost:Math.round(d.price*0.3*10)/10,
   soldout:false,stock:99})});
 S.milkSeeded=true;
 if(typeof fastCat!=="undefined")fastCat="";
 save();closeModal();render();
 toast("奶茶分类已套用：新增分类 "+p.newCats.length+"、饮品 "+p.newDishes.length)}

/* ---------- 会员条 ---------- */
function mtMember(){return S.milkMemberId?memberById(S.milkMemberId):null}
function mtMemBarHtml(){
 var m=mtMember();
 if(m){
  var saveAmt=(typeof memberPriceSave==="function")?memberPriceSave(S.fastCart||[],m):0;
  var pts=Math.floor(orderTotal(S.fastCart||[]));
  return '<div class="mt-mem"><div class="row" style="align-items:center">'
   +'<span class="mem-tag">会员</span><b>'+esc(m.name)+'</b>'
   +'<span class="badge b-res">'+esc(m.level||"")+'</span>'
   +'<span class="muted">'+esc(maskPhone(m.phone||""))+' · 余额 '+money(m.balance||0)
   +' · 积分 '+(m.points||0)+'</span><span class="grow"></span>'
   +'<button class="btn" data-mt-act="mem-clear">取消</button></div>'
   +(saveAmt>0||pts>0?'<div class="muted" style="margin-top:4px">会员价预计省 '
     +money(saveAmt)+' · 预计积分 +'+pts+'（结账时结算）</div>':"")
   +'</div>'}
 return '<div class="mt-mem"><div class="row" style="align-items:center">'
  +'<span class="mem-tag">会员</span>'
  +'<input class="grow" inputmode="tel" autocomplete="off" placeholder="手机号 / 卡号绑会员"'
  +' aria-label="手机号搜索会员" oninput="mtMemInput(this.value)">'
  +'</div><div id="mtMemRes"></div></div>'}
window.mtMemInput=function(v){
 var box=document.getElementById("mtMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-mt-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">余额 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};

