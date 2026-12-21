/* split-deep2: modules/cashier/23-actions-d.js 第2-631行 (part 1/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 23-actions-d.js：动作分发D(点菜~结账退菜)（原 index.html 61939-64800 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* 巨型事件分发拆分第二轮：分类沽清模块动作（原 switch 内分支原样搬出） */
function handleCatStockAct(act,el,id,ctx,t,e){
 switch(act){
 case "cat":{var _cv=el.getAttribute("data-c");catF=(catF===_cv?"":_cv);dishLimit=48;render();break}
 case "cat-toggle":{var _ck=el.getAttribute("data-k"),_cv=el.getAttribute("data-v");
   var _opening=catOpen[_ck]!==_cv;
   catOpen[_ck]=_opening?_cv:null;
   if(_opening&&_ck.indexOf("rep:")===0){
    var _rc=_ck.slice(4);
    var _cats=_rc==="biz"?(window._repCatsBiz||[])
     :(REP_GROUPS[_rc]||[]);
    var _c0=_cats.filter(function(c){return c[0]===_cv})[0];
    if(_c0&&_c0[1].length)repSubByCat[_rc]=_c0[1][0];
    if(_rc==="biz")window.__repCat=_cv}
   if(_opening&&_ck==="group"){
    var _gc=(window._grpCats||[]).filter(function(c){return c[0]===_cv})[0];
    if(_cv==="集团报表"){grpTab="report";
     if(!repSubByCat.group)repSubByCat.group=GRP_REP_SUBS[0]}
    else if(_gc&&_gc[1].length)grpTab=_gc[1][0][0]}
   if(_opening&&_ck==="people"){
    var _pc=PEOPLE_CATS.filter(function(c){return c[0]===_cv})[0];
    if(_pc&&_pc[1].length)peopleTab=_pc[1][0][0]}
   if(_opening&&_ck==="device"){
    var _dc=DEV_CATS.filter(function(c){return c[0]===_cv})[0];
    if(_dc&&_dc[1].length)deviceTab=_dc[1][0][0]}
   if(_opening&&_ck==="stock"){
    var _cat=STOCK_CATS.filter(function(c){return c[0]===_cv})[0];
    if(_cat&&_cat[1].length){var _fv=_cat[1][0][0];
     if(_fv.indexOf("crep:")===0){window._stkRepSet="chain";repSubByCat.stock=_fv.slice(5);stockTab="report"}
     else if(_fv.indexOf("rep:")===0){window._stkRepSet="main";repSubByCat.stock=_fv.slice(4);stockTab="report"}
     else stockTab=_fv}}
   render();
   if(_opening&&_ck==="stock"&&stockTab==="report"){
    var _rs2=document.getElementById("repSec-stock");
    if(_rs2)_rs2.scrollIntoView({block:"start"})}
   break}
 case "batch-release":{ensureStockCfg();
   var bri2=invById(id);if(!bri2)break;
   var brBid2=el.getAttribute("data-batch-id")||"";
   var brBatch2=(bri2.batches||[]).filter(function(b){
    return b.id===brBid2})[0];
   if(!brBatch2||!brBatch2.quarantine){
    toast("这批不在待检里，请重新打开批次列表");break}
   delete brBatch2.quarantine;
   if(brBatch2.wh==="待检仓")brBatch2.wh=bri2.warehouse||"后厨仓";
   invSync(bri2);
   stockLedgerAdd("待检合格",bri2,0,
    "待检批次核对合格转可售 "+brBatch2.qty+bri2.unit
    +(brBatch2.expire?" · 到期 "+brBatch2.expire:""));
   log("待检合格",bri2.name+" "+brBatch2.qty+bri2.unit);
   save();stockBatchesModal(id);render();
   toast(bri2.name+" 待检批次已转可售");break}
 case "batch-recall":{ensureStockCfg();
   var bri=invById(id);if(!bri)break;
   /* 按批次唯一ID定位，同价同效期的另一批不能误删 */
   var brBid=el.getAttribute("data-batch-id")||"";
   var brBatch=brBid?(bri.batches||[]).filter(function(b){
    return b.id===brBid})[0]:null;
   if(!brBatch){toast("这批已经不在库存里了，请重新打开批次列表");break}
   var brExp=brBatch.expire||"";
   var brQty=brBatch.qty;
   bri.batches=bri.batches.filter(function(b){return b!==brBatch});
   invSync(bri);bri.loss=r2((bri.loss||0)+brQty);
   stockLedgerAdd("损耗",bri,-brQty,"批次召回"
    +(brExp?" · 到期 "+brExp:""));
   var brDishes=S.dishes.filter(function(d){
    return costCardOf(d).items.some(function(x){
     return x.name===bri.name})});
   if(bri.qty<=0&&S.stockRules.autoSoldout)
    brDishes.forEach(function(d){d.soldout=true});
   log("批次召回",bri.name+" "+brQty+bri.unit);
   save();closeModal();render();
   toast("已召回 "+bri.name+" "+brQty+bri.unit
    +(brDishes.length?"，关联菜品："
      +brDishes.map(function(d){return d.name}).join("、"):""));break}
 case "recipe-add":{ensureStockCfg();
   var rdish=$("#rc-dish").value,ritem=$("#rc-item").value,
    rqty=parseFloat($("#rc-qty").value)||0;
   if(rqty<=0){toast("填每份用量");break}
   var rec=S.recipes.filter(function(r){return r.dish===rdish})[0];
   if(!rec){rec={id:uid("rc"),dish:rdish,items:[]};S.recipes.unshift(rec)}
   var exist=rec.items.filter(function(x){return x.name===ritem})[0];
   if(exist)exist.qty=rqty;else rec.items.push({name:ritem,qty:rqty});
   var rd=S.dishes.filter(function(d){return d.name===rdish})[0];
   if(rd&&rd.costCard){
    rd.costCard.items=rec.items.map(function(x){
     var old=rd.costCard.items.filter(function(y){
      return y.name===x.name})[0]||{};
     return {name:x.name,qty:x.qty,loss:old.loss||0,price:old.price}});
    rd.cost=costCardCalc(rd).total}
   save();render();toast("配方已保存："+rdish+" 每份扣 "+ritem+" "+rqty);break}
 case "recipe-del":{ensureStockCfg();
   var rdel=S.recipes.filter(function(r){return r.id===id})[0];
   S.recipes=S.recipes.filter(function(r){return r.id!==id});
   /* T289 成本卡与配方同源：删配方必须清成本卡，否则销售仍按成本卡扣料 */
   if(rdel)S.dishes.forEach(function(d){
    if(d.name===rdel.dish&&d.costCard)delete d.costCard});
   save();render();toast("配方已删除，成本卡已清空");break}
 case "cat-add":{
   var newCat=$("#cat-new").value.trim();
   if(!newCat){toast("填新分类名");break}
   if(S.cats.indexOf(newCat)>=0){toast("已有这个分类");break}
   S.cats.push(newCat);
   if(!Array.isArray(S.comboCats))S.comboCats=[];
   if($("#cat-new-combo").checked)S.comboCats.push(newCat);
   save();render();toast("分类「"+newCat+"」已添加"
    +($("#cat-new-combo")&&S.comboCats.indexOf(newCat)>=0?"（套餐分类）":""));break}
 case "cat-rename":{
   var ci=parseInt(el.getAttribute("data-i"),10),oldCat=S.cats[ci];
   var renamed=$("#cat-name-"+ci).value.trim();
   if(!renamed){toast("分类名不能为空");break}
   if(renamed!==oldCat&&S.cats.indexOf(renamed)>=0){toast("已有这个分类名");break}
   S.cats[ci]=renamed;
   S.dishes.forEach(function(d){if(d.cat===oldCat)d.cat=renamed});
   if(Array.isArray(S.comboCats))S.comboCats=S.comboCats.map(function(c){
    return c===oldCat?renamed:c});
   if(S.settings.tempCat===oldCat)S.settings.tempCat=renamed;
   if(catF===oldCat)catF=renamed;
   save();render();toast("分类已改名："+oldCat+" → "+renamed);break}
 case "cat-up":case "cat-down":{
   var mi=parseInt(el.getAttribute("data-i"),10);
   var mj=act==="cat-up"?mi-1:mi+1;
   if(mj<0||mj>=S.cats.length)break;
   var swapCat=S.cats[mi];S.cats[mi]=S.cats[mj];S.cats[mj]=swapCat;
   save();render();toast("分类顺序已调整");break}
 case "cat-combo":{
   var ki=parseInt(el.getAttribute("data-i"),10),kCat=S.cats[ki];
   if(!Array.isArray(S.comboCats))S.comboCats=[];
   if(S.comboCats.indexOf(kCat)>=0){
    S.comboCats=S.comboCats.filter(function(c){return c!==kCat});
    toast("「"+kCat+"」已取消套餐分类")}
   else{S.comboCats.push(kCat);toast("「"+kCat+"」已设为套餐分类")}
   save();render();break}
 case "cat-add-dish":{
   var ai2=parseInt(el.getAttribute("data-i"),10);
   dishEditModal({name:"",cat:S.cats[ai2],price:0,member:0});break}
 case "cat-del":{
   var di=parseInt(el.getAttribute("data-i"),10),delCat=S.cats[di];
   if(S.cats.length<=1){toast("至少留一个分类");break}
   var moved=S.dishes.filter(function(d){return d.cat===delCat});
   var fallback=S.cats.filter(function(c){return c!==delCat})[0];
   moved.forEach(function(d){d.cat=fallback});
   S.cats=S.cats.filter(function(c){return c!==delCat});
   if(Array.isArray(S.comboCats))
    S.comboCats=S.comboCats.filter(function(c){return c!==delCat});
   if(S.settings.tempCat===delCat)S.settings.tempCat=fallback;
   (S.settings.tempPresets||[]).forEach(function(tp){if(tp.cat===delCat)tp.cat=fallback});
   if(S.miniDecor&&Array.isArray(S.miniDecor.hiddenCats))
    S.miniDecor.hiddenCats=S.miniDecor.hiddenCats.filter(function(c){return c!==delCat});
   if(catF===delCat)catF="";
   save();render();
   toast("分类「"+delCat+"」已删除"
    +(moved.length?"，"+moved.length+" 道菜移到「"+fallback+"」":""));break}
 case "soldout-open":window._soldQ="";soldoutModal();break;
 case "soldout-toggle":{var sd=dishById(id);if(!sd)break;sd.soldout=!sd.soldout;
   if(!sd.soldout&&sd.soldoutByQty){sd.remainQty=null;sd.soldoutByQty=false}
   sd.soldoutDate=sd.soldout?localToday():"";sd.soldoutBySched=false
   var _warn=sd.soldout?soldOrderedWarn(sd):"";
   soldRecord(sd,sd.soldout?"沽清":"恢复",sd.soldout?soldReason():"");
   log("沽清",sd.name+(sd.soldout?" 已沽清":" 已恢复"));save();render();soldoutModal();
   toast(_warn||(sd.name+(sd.soldout?" 已沽清，点菜页不能点了":" 已恢复供应")));break}
 case "soldout-qty":{var sq=dishById(id);if(!sq)break;
   var qv=parseInt(($("#sold-qty-"+id)||{}).value,10);
   if(isNaN(qv)||qv<0){toast("填剩余份数，如 5");break}
   sq.remainQty=qv;sq.soldout=qv<=0;sq.soldoutByQty=qv<=0;
   log("沽清份数",sq.name+" 剩 "+qv+" 份");save();render();soldoutModal();
   toast(sq.name+(qv<=0?" 已沽清":" 还剩 "+qv+" 份，下单自动扣"));break}
 case "soldout-unlimited":{var su=dishById(id);if(!su)break;
   su.remainQty=null;if(su.soldoutByQty){su.soldout=false;su.soldoutByQty=false}
   log("沽清份数",su.name+" 恢复不限量");save();render();soldoutModal();
   toast(su.name+" 已恢复不限量");break}
 case "soldout-cat":{var sc=($("#sold-cat")||{}).value,on=el.getAttribute("data-v")==="1",cn=0;
   var _cr=soldReason();
   S.dishes.forEach(function(d){if(d.cat===sc){d.soldout=on;d.soldoutDate=on?localToday():"";
     soldRecord(d,on?"沽清":"恢复",on?_cr:"");
     if(!on&&d.soldoutByQty){d.remainQty=null;d.soldoutByQty=false}cn++}});
   log("分类沽清",sc+(on?" 沽清 ":" 恢复 ")+cn+" 道");save();render();soldoutModal();
   toast(sc+(on?" 已全部沽清":" 已全部恢复")+"（"+cn+" 道）");break}
 case "sold-pick-cat":window._soldCatF=el.getAttribute("data-v")||"全部";
   var _scEl=$("#sold-cat");soldoutModal();break;
 case "sold-pick-all":{var _cf=window._soldCatF||"全部",_q=window._soldQ||"";
   if(!window._soldPicked)window._soldPicked={};
   S.dishes.forEach(function(d){if((_cf==="全部"||d.cat===_cf)&&(!_q||d.name.indexOf(_q)>=0||d.cat.indexOf(_q)>=0))window._soldPicked[d.id]=true});
   soldoutModal();toast("已全选当前显示 "+Object.keys(window._soldPicked).length+" 道");break}
 case "sold-pick-none":window._soldPicked={};soldoutModal();break;
 case "sold-pick-batch":{var _on=el.getAttribute("data-v")==="1",_ids=Object.keys(window._soldPicked||{}),_n=0,_r=soldReason();
   if(!_ids.length){toast("先勾选菜品，再点批量");break}
   _ids.forEach(function(_id){var d=dishById(_id);if(!d)return;
     d.soldout=_on;d.soldoutDate=_on?localToday():"";d.soldoutBySched=false;
     if(!_on&&d.soldoutByQty){d.remainQty=null;d.soldoutByQty=false}
     soldRecord(d,_on?"沽清":"恢复",_on?_r:"");_n++});
   window._soldPicked={};
   log("批量沽清",(_on?"沽清 ":"恢复 ")+_n+" 道");save();render();soldoutModal();
   toast("已"+(_on?"批量沽清 ":"批量恢复 ")+_n+" 道");break}
 case "soldout-sched":{var ss=dishById(id);if(!ss)break;var w=soldSchedFromForm();if(!w)break;
   ss.soldoutWindow=w;applySoldoutSchedule();
   log("定时沽清",ss.name+" "+w.start+"-"+w.end);save();render();soldoutModal();
   toast(ss.name+" 定时沽清已设："+w.start+"-"+w.end+" 到点自动沽清、到点恢复");break}
 case "soldout-cat-sched":{var w2=soldSchedFromForm();if(!w2)break;
   var sc2=($("#sold-cat")||{}).value,cn2=0;
   S.dishes.forEach(function(d){if(d.cat===sc2){d.soldoutWindow=JSON.parse(JSON.stringify(w2));cn2++}});
   applySoldoutSchedule();log("分类定时沽清",sc2+" "+cn2+" 道");save();render();soldoutModal();
   toast(sc2+" 定时沽清已设（"+cn2+" 道）");break}
 case "soldout-sched-clear":{var sx=dishById(id);if(!sx)break;
   sx.soldoutWindow=null;if(sx.soldoutBySched){sx.soldout=false;sx.soldoutBySched=false}
   save();render();soldoutModal();toast(sx.name+" 定时已取消");break}
 case "batch-price":
   showModal("<h2>批量改价</h2><label class='f'><span>全部菜品价格调整 %（如 5 = 涨5%，-5 = 降5%）</span>"
    +'<input id="bp-pct" type="number" value="5"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="batch-price-do">确认改价</button></div>');break;
 case "batch-price-do":{var pct=parseFloat($("#bp-pct").value);
   if(!(pct>=-90&&pct<=500)){toast("调整幅度填 -90 到 500");break}
   S.dishes.forEach(function(d){
    d.price=Math.min(PRICE_MAX,Math.max(0,Math.round(d.price*(1+pct/100)*100)/100));
    d.member=Math.min(PRICE_MAX,Math.max(0,Math.round(d.member*(1+pct/100)*100)/100))});
   opLog("收银台（老板）","老板","改价","—",0,"全部菜品批量改价 "+pct+"%");
   closeModal();render();toast("已批量改价 "+pct+"%");break}
 case "batch-soldout":{var anyOn=S.dishes.some(function(d){return !d.soldout});
   if(anyOn){S._batchSoldoutPrev=S.dishes.filter(function(d){return d.soldout}).map(function(d){return d.id});
    S.dishes.forEach(function(d){d.soldout=true})}
   else{var prev=S._batchSoldoutPrev||[];
    S.dishes.forEach(function(d){d.soldout=prev.indexOf(d.id)>=0});
    S._batchSoldoutPrev=null}
   render();
   toast(anyOn?"全部菜品已沽清":"已恢复在售（原单独沽清的保持沽清）");break}
 case "type-add":{var tn=$("#type-new").value.trim();if(!tn){toast("填类型名");break}
   if(S.types.some(function(t){return t.name===tn})){toast("已有这个桌台类型");break}
   S.types.push({name:tn,shape:"⬜",
    seats:Math.max(1,parseInt($("#type-seats").value,10)||4),min:0,fee:0});
   render();break}
 case "type-edit":{var _ty=S.types[parseInt(el.getAttribute("data-i"),10)];
   if(!_ty)break;
   showModal("<h2>编辑桌台类型</h2>"
    +'<label class="f"><span>类型名</span><input id="ty-name" value="'
    +esc(_ty.name)+'"></label>'
    +'<label class="f"><span>座位数</span><input id="ty-seats" type="number" min="1" value="'
    +(_ty.seats||4)+'"></label>'
    +'<label class="f"><span>最低消费（元）</span><input id="ty-min" type="number" min="0" value="'
    +(_ty.min||0)+'"></label>'
    +'<label class="f"><span>服务费（元）</span><input id="ty-fee" type="number" min="0" value="'
    +(_ty.fee||0)+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="type-save" data-i="'
    +el.getAttribute("data-i")+'">保存</button></div>');break}
 case "type-save":{var _ty2=S.types[parseInt(el.getAttribute("data-i"),10)];
   if(!_ty2)break;
   var _tn2=($("#ty-name")||{}).value.trim();
   if(!_tn2){toast("填类型名");break}
   if(S.types.some(function(t){return t!==_ty2&&t.name===_tn2})){
    toast("已有这个桌台类型");break}
   var _oldTy=_ty2.name;_ty2.name=_tn2;
   _ty2.seats=Math.max(1,parseInt(($("#ty-seats")||{}).value,10)||4);
   _ty2.min=Math.max(0,parseFloat(($("#ty-min")||{}).value)||0);
   _ty2.fee=Math.max(0,parseFloat(($("#ty-fee")||{}).value)||0);
   if(_oldTy!==_tn2)S.tables.forEach(function(t){
    if(t.type===_oldTy)t.type=_tn2});
   closeModal();render();toast("桌台类型已保存");break}
 case "type-del":{var _ty3=S.types[parseInt(el.getAttribute("data-i"),10)];
   if(!_ty3)break;
   var _used=S.tables.filter(function(t){return t.type===_ty3.name}).length;
   if(_used){toast("还有 "+_used+" 张桌在用「"+_ty3.name
    +"」，先把这些桌改成其他类型再删");break}
   if(S.types.length<=1){toast("至少留一个桌台类型");break}
   S.types.splice(S.types.indexOf(_ty3),1);render();
   toast("已删除桌台类型 "+_ty3.name);break}
 case "market-add":{var mkRows=$("#mk-rows");
   if(mkRows){mkRows.insertAdjacentHTML("beforeend",
     mkRowHtml({name:"",start:"",end:"",on:true}));
    var mkNames=$$("#mk-rows .mk-r-name");
    if(mkNames.length)mkNames[mkNames.length-1].focus()}break}
 case "market-del":{var mkRow=el.closest(".mk-row");
   if(mkRow){mkRow.remove();toast("已删这一行，点「保存市别设置」生效")}break}
 case "market-save":{
   var pc8=ensurePriceCfg();
   var mkList=[],mkBad="",mkSeen={},mkPriceUpdates=[];
   $$("#mk-rows .mk-row").forEach(function(r,i){
    var nm=r.querySelector(".mk-r-name").value.trim();
    var st=r.querySelector(".mk-r-start").value;
    var en=r.querySelector(".mk-r-end").value;
    function mkSel(cls){var out=[];
     r.querySelectorAll("."+cls+":checked").forEach(function(x){out.push(x.value)});
     return out}
    var binds={areas:mkSel("mk-b-area"),tables:mkSel("mk-b-table"),
     promos:mkSel("mk-b-promo"),coupons:mkSel("mk-b-coupon"),
     dishes:mkSel("mk-b-dish"),groupBuys:mkSel("mk-b-group"),
     recharge:mkSel("mk-b-recharge")};
    var hasBind=Object.keys(binds).some(function(k){return binds[k].length});
    if(!nm&&!st&&!en&&!hasBind)return;
    if(!nm){mkBad=mkBad||("第 "+(i+1)+" 个市别没填名称");return}
    if(!st||!en){mkBad=mkBad||("「"+nm+"」起止时间填全");return}
    if(st===en){mkBad=mkBad||("「"+nm+"」开始和结束不能一样");return}
    if(mkSeen[nm]){mkBad=mkBad||("市别名称「"+nm+"」重复了");return}
    mkSeen[nm]=1;
    var mkId=r.getAttribute("data-mkid")||uid("mk");
    r.querySelectorAll(".mk-dish-price-input").forEach(function(inp){
     var dishId=inp.getAttribute("data-dish-id"),raw=String(inp.value).trim();
     var dish=dishById(dishId);if(!dish)return;
     var oldPrice=dish.marketPrices&&dish.marketPrices[mkId]>0
      ?dish.marketPrices[mkId]:(dish[mkId+"Price"]>0?dish[mkId+"Price"]:0);
     var nv=raw===""?0:parseFloat(raw);
     if(validPrice(nv)==null){
      mkBad=mkBad||("「"+nm+"」"+dish.name+"市别价填 0 到 "+PRICE_MAX+" 之间的数");return}
     nv=Math.round(nv*100)/100;
     if(nv>0&&binds.dishes.indexOf(dishId)<0)binds.dishes.push(dishId);
     if(nv!==oldPrice)mkPriceUpdates.push(
      {marketId:mkId,marketName:nm,dishId:dishId,oldPrice:oldPrice,price:nv})});
    mkList.push({id:mkId,name:nm,
     start:st,end:en,on:r.querySelector(".mk-r-on").checked,
     areas:binds.areas,tables:binds.tables,promos:binds.promos,
     coupons:binds.coupons,dishes:binds.dishes,groupBuys:binds.groupBuys,
     recharge:binds.recharge,
     dishMode:(r.querySelector(".mk-r-dishmode")||{}).value==="hide"?"hide":"grey"})});
   if(mkBad){toast(mkBad);break}
   if(!mkList.length){toast("至少留一个市别");break}
   if(mkPriceUpdates.length&&typeof permCan==="function"&&!permCan("op_price")){
    toast("没有改价权限");break}
   pc8.markets=mkList;
   mkPriceUpdates.forEach(function(u){
    var dish=dishById(u.dishId);if(!dish)return;
    if(!dish.marketPrices)dish.marketPrices={};
    dish.marketPrices[u.marketId]=u.price;
    if(u.marketId==="lunch")dish.lunchPrice=u.price;
    if(u.marketId==="dinner")dish.dinnerPrice=u.price;
    if(u.marketId==="night")dish.nightPrice=u.price;
    opLog("收银台（老板）","老板","改价","—",u.price,
     dish.name+" "+u.marketName+"价 "
     +(u.oldPrice>0?money(u.oldPrice):"同原价")+" → "
     +(u.price>0?money(u.price):"同原价"))});
   mkList.forEach(function(m){
    if(m.id==="lunch"){pc8.lunchStart=m.start;pc8.lunchEnd=m.end}
    if(m.id==="dinner"){pc8.dinnerStart=m.start;pc8.dinnerEnd=m.end}
    if(m.id==="night"){pc8.nightStart=m.start;pc8.nightEnd=m.end}});
   pc8.marketOn=$("#mk-market-on").checked;
   log("市别设置","保存市别设置");save();render();toast("市别设置已保存");break}
 case "cat-mode":{var cm=el.getAttribute("data-v");S.theme.catMode=cm;
   var wasModal=$("#mask").classList.contains("show");
   applyCat();save();
   if(cm==="off"){closeModal();if(view==="custom")render();
    toast(assistantName()+"已关闭，自定义系统里可重新打开")}
   else if(wasModal){aiServiceModal();
    toast(assistantName()+(cm==="rest"?"休息中":cm==="active"?"活动中":"自动活动休息"))}
   else{render();
    toast(assistantName()+(cm==="rest"?"休息中":cm==="active"?"活动中":"自动活动休息"))}
   break}
 case "cat-wander":{var cw=el.getAttribute("data-v")==="on";
   S.theme.catWander=cw;
   var fabW=$("#aiFab");
   if(!cw&&fabW){fabW.classList.remove("cat-walking","cat-face-left");
    _catWander.s=null;_catWander.state="";applyCatPos(fabW)}
   applyCat();save();
   if($("#mask").classList.contains("show"))aiServiceModal();else render();
   toast(assistantName()+(cw?"开始溜达，沿边缘走动":"溜达已关，停在原地"));
   break}
 }
}
/* 巨型事件分发拆分第二轮：点菜菜品模块动作（原 switch 内分支原样搬出） */
function handleOrderDishAct(act,el,id,ctx,t,e){
 switch(act){
 case "search-dish":dishQ=$("#dishSearch").value.trim();dishLimit=48;render();break;
 case "add-dish":case "add-fast":case "add-pre":{var d=dishById(id),c2=act==="add-fast"?"fast":act==="add-pre"?"pre":"table";
   if(dishPriceBad(d)){toast(d.name+" 价格异常，先在菜品设置改价");break}
   var dms2=dishMarketState(d,ctxMarketTable(c2));
   if(!dms2.ok){toast(d.name+" "+dms2.reason);break}
   if(c2==="fast"&&!retailGuard(d))break;
   if(d.combo)comboModal(d,c2);else if(d.weighed)weighModal(d,c2);
   else if(dishHasSpec(d))specModal(d,c2);
   else{addToOrder(orderOf(c2),d,1,"",0,null,ctxMarketTable(c2));render()}break}
 case "spec-add":{var sd=dishById(id);
   var sdms=dishMarketState(sd,ctxMarketTable(ctx));
   if(!sdms.ok){toast(sd.name+" "+sdms.reason);break}
   addToOrder(orderOf(ctx),sd,1,"",0,
    {label:el.getAttribute("data-label"),
     price:parseFloat(el.getAttribute("data-price"))||sd.price},ctxMarketTable(ctx));
   closeModal();render();toast(sd.name+" 已加入");break}
 case "combo-reroll":{var sides=S.dishes.filter(function(x){return x.cat==="素菜"||x.cat==="凉菜"});
   $("#comboPick").textContent=sides[Math.floor(Math.random()*sides.length)].name;break}
 case "combo-add":{var cd=dishById(id);
   var cdms=dishMarketState(cd,ctxMarketTable(ctx));
   if(!cdms.ok){toast(cd.name+" "+cdms.reason);break}
   var _items=(cd.comboItems||[]).map(function(id){var x=dishById(id);return x?x.name:""}).filter(Boolean);
   var note=(_items.length?"套餐明细："+_items.join("、")+"；":"")
    +($("#comboPick").getAttribute("data-fixed")?"固定配菜：":"随机配菜：")+$("#comboPick").textContent
    +($("#combo-note").value.trim()?"；"+$("#combo-note").value.trim():"");
   addToOrder(orderOf(ctx),cd,1,note,0,null,ctxMarketTable(ctx));closeModal();render();toast(cd.name+" 已加入");break}
 case "temp-dish":tempDishModal(ctx||"table");break;
 case "temp-dish-fast":tempDishModal("fast");break;
 case "temp-row-add":{var tdRows=$("#td-rows");
   if(tdRows){tdRows.insertAdjacentHTML("beforeend",tdRowHtml(false));
    var tdNames=$$("#td-rows .td-r-name");
    if(tdNames.length)tdNames[tdNames.length-1].focus()}break}
 case "temp-row-del":{var tdRow=el.closest(".td-row");
   if(tdRow)tdRow.remove();break}
 case "temp-preset-add":{var tpRows=$("#tp-rows");
   if(tpRows){tpRows.insertAdjacentHTML("beforeend",tpRowHtml(null));
    var tpNames=$$("#tp-rows .tp-r-name");
    if(tpNames.length)tpNames[tpNames.length-1].focus()}break}
 case "temp-preset-del":{var tpRow=el.closest(".tp-row");
   if(tpRow){tpRow.remove();toast("已删这一行，点保存生效")}break}
 case "temp-add":{
   var tdList=[],tdBadRow=0,tdBadMsg="";
   /* 勾选的预设模板：多选一次加入，各用各的分类口味做法图片 */
   $$(".tp-pick-item").forEach(function(item){
    var chk=item.querySelector(".tp-pick-check");
    if(!chk||!chk.checked)return;
    var p=tempPresets().filter(function(x){return x.id===chk.value})[0];
    if(!p)return;
    var pq=Math.max(1,parseInt(item.querySelector(".tp-pick-qty").value,10)||1);
    tdList.push({name:p.name,price:p.price||0,
     member:p.member>0?p.member:(p.price||0),qty:pq,
     cat:p.cat||S.settings.tempCat,taste:p.taste||"",
     method:p.method||"",img:p.img||"",presetId:p.id})});
   var tdPresetN=tdList.length;
   $$("#td-rows .td-row").forEach(function(r,i){
    var nm=r.querySelector(".td-r-name").value.trim();
    var rawPr=parseFloat(r.querySelector(".td-r-price").value);
    var pr=isNaN(rawPr)?0:rawPr;
    var mb=parseFloat(r.querySelector(".td-r-member").value);
    var qt=Math.max(1,parseInt(r.querySelector(".td-r-qty").value,10)||1);
    if(!nm){if(!tdPresetN&&(pr>0||!isNaN(mb))){tdBadRow=tdBadRow||(i+1);
      tdBadMsg=tdBadMsg||"填了价格没填名称，补上名称或删掉这行"}return}
    if(nm.length>20){tdBadRow=tdBadRow||(i+1);
     tdBadMsg=tdBadMsg||"菜名太长（最多20字）";return}
    if(!(pr>0)){tdBadRow=tdBadRow||(i+1);
     tdBadMsg=tdBadMsg||"价格要大于0，0元菜走赠菜";return}
    if(!isNaN(mb)&&mb<0){tdBadRow=tdBadRow||(i+1);
     tdBadMsg=tdBadMsg||"会员价不能是负数";return}
    tdList.push({name:nm,price:pr,member:isNaN(mb)?pr:mb,qty:qt})});
   if(tdBadRow){toast("第 "+tdBadRow+" 行"+(tdBadMsg||"填得不对"));break}
   var _zeroTemp=tdList.filter(function(x){
     return !(x.price>0)||(x.member!=null&&x.member<=0&&x.price>0)});
   if(_zeroTemp.length&&typeof permCan==="function"&&!permCan("op_giftDish")){
    toast("0元临时菜（"+_zeroTemp.map(function(x){return x.name}).join("、")
     +"）等于赠菜，当前职务没有赠菜权限，已拦截");break}
   if(_zeroTemp.length){
    var _zAmt=_zeroTemp.reduce(function(a,x){
      return a+Math.max(0,(x.price||0)-(x.member||0))*(x.qty||1)},0);
    var _zMsg=limitCheck("giftAmt",
     Math.round((orderGiftTotal(orderOf(ctx))+_zAmt)*100)/100,"赠菜");
    if(_zMsg){toast(_zMsg+"，0元临时菜先别加");break}}
   if(!tdList.length){toast("勾选预设临时菜，或填名称手动添加，可点「＋ 再加一道临时菜」一次加多道");break}
   var tdCat=$("#td-cat-new").value.trim()||$("#td-cat").value||S.settings.tempCat;
   var tdTaste=$("#td-taste-new").value.trim()||$("#td-taste").value;
   var tdMethod=[$("#td-method").value,$("#td-method-note").value.trim()]
    .filter(Boolean).join(" · ");
   var tdImg=window._tdImg||$("#td-img-url").value.trim();
   var tdOrder=orderOf(ctx),tdSaveFormal=$("#td-save").checked;
   tdList.forEach(function(x){
    var cat=x.presetId?(x.cat||tdCat):tdCat;
    if(S.cats.indexOf(cat)<0)S.cats.push(cat);
    var taste=x.presetId?x.taste:tdTaste;
    var method=x.presetId?x.method:tdMethod;
    var td={id:x.presetId?("tmppreset-"+x.presetId):uid("tmp"),
     name:x.name,cat:cat,price:x.price,
     member:x.member,soldout:false,
     taste:taste,method:method,
     img:x.presetId?x.img:tdImg,temp:true};
    if(tdSaveFormal){
     var exist=S.dishes.filter(function(d){return d.id===td.id})[0];
     if(exist)Object.assign(exist,td);else S.dishes.push(td)}
    addToOrder(tdOrder,td,x.qty,
     "临时菜"+(taste?" · "+taste:"")+(method?" · "+method:""))});
   window._tdImg="";save();closeModal();render();
   toast("已加入 "+tdList.length+" 道临时菜："
    +tdList.map(function(x){return x.name}).join("、")
    +(tdSaveFormal?"（已存为正式菜品）":""));break}
 case "cart-toggle":{var cartTglKey=ctx+":"+el.getAttribute("data-k");
   cartOpenKey=cartOpenKey===cartTglKey?"":cartTglKey;render();break}
 case "cart-del":{var od=orderOf(ctx),itd=od.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(itd&&itd.status!=="new"){toast("已送单的菜用退菜");break}
   if(itd)doReturnDish(ctx,itd.key,false);break}
 case "qty":{var o=orderOf(ctx),it=o.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(it&&it.status!=="new"){toast("已送厨的菜不能直接改数量，用加菜或退菜");break}
   if(it&&parseInt(el.getAttribute("data-d"),10)<0&&it.qty+parseInt(el.getAttribute("data-d"),10)<=0){
    doReturnDish(ctx,it.key,false);break}
   if(it){var _d=parseInt(el.getAttribute("data-d"),10);
    var _dish=dishById(it.dishId);
    if(_d>0&&_dish&&_dish.remainQty!=null){
     if(_dish.remainQty<=0){toast(_dish.name+" 已沽清，只剩 0 份");break}
     _dish.remainQty--;if(_dish.remainQty<=0){_dish.remainQty=0;_dish.soldout=true;_dish.soldoutByQty=true}}
    if(_d<0&&_dish&&_dish.remainQty!=null){
     _dish.remainQty++;if(_dish.soldoutByQty){_dish.soldout=false;_dish.soldoutByQty=false}}
    it.qty=Math.min(999,it.qty+_d);
    if(it.qty<=0)o.splice(o.indexOf(it),1)}render();break}
 case "note":{var o2=orderOf(ctx),it2=o2.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(it2&&it2.status==="returned"){toast("已退菜不能改口味/做法");break}
   if(it2&&cartServed(it2)){toast(it2.name+" 已上菜，不能改口味/做法");break}
   if(it2)noteModal(it2,ctx,el.getAttribute("data-kind"));break}
 case "note-chip":{
   if(el.getAttribute("data-act")==="method-del"||el.getAttribute("data-act")==="taste-del")break;
   var turnOn=!el.classList.contains("on");
   if(turnOn&&el.getAttribute("data-single")==="1")
    $$(".note-chip[data-single='1']").forEach(function(c){if(c.getAttribute("data-g")===el.getAttribute("data-g")){c.classList.remove("on");c.setAttribute("aria-pressed","false")}});
   el.classList.toggle("on",turnOn);el.setAttribute("aria-pressed",String(turnOn));break}
 case "taste-add":{var o9=orderOf(ctx),it9=o9.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var tv=($("#taste-new")||{}).value||"";tv=tv.trim().replace(/\s+/g,"");
   if(!tv){toast("先输入自定义口味");break}
   if(it9){applyNote(it9,"taste");noteModal(it9,ctx,"taste")}
   save();toast("已添加自定义口味："+tv);break}
 case "taste-del":{var o10=orderOf(ctx),it10=o10.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var dn10=el.getAttribute("data-n");
   if(it10)applyNote(it10,"taste");
   S.settings.customTastes=(S.settings.customTastes||[]).filter(function(x){return x!==dn10});
   if(it10){it10.note=(it10.note||"").split(/\s+/).filter(function(w){return w&&w!==dn10}).join(" ");
     noteModal(it10,ctx,"taste")}
   save();toast("已删除自定义口味："+dn10);break}
 case "note-save":{var o3=orderOf(ctx),it3=o3.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var nkind=el.getAttribute("data-kind")||"method";
   if(it3)applyNote(it3,nkind);
   save();closeModal();render();
   toast((it3&&it3.note?(nkind==="taste"?"口味":"做法")+"已保存："+it3.note:"已清空")
    +(it3&&it3.status==="sent"?"；这道已下单，后厨按原单做，改动请补打后厨单告知":""));break}
 case "note-clear":{var o6=orderOf(ctx),it6=o6.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var ckind=el.getAttribute("data-kind")||"method";
   if(it6){var cp=noteParts(it6);
    it6.note=(ckind==="taste"?cp.method.concat(cp.custom):cp.taste).join(" ")}
   closeModal();render();toast((ckind==="taste"?"口味":"做法")+"已清空");break}
 case "item-qty":case "item-price":case "item-disc":{
   var oi=orderOf(ctx),iti=oi.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(!iti){toast("先选一道菜");break}
   if(iti.status==="returned"){toast("已退菜不能改");break}
   if(isGiftItem(iti)){toast("赠菜不能改量/改价/打折，先取消赠菜");break}
   var kind=act==="item-qty"?"qty":act==="item-price"?"price":"disc";
   var ttl=kind==="qty"?"改数量":kind==="price"?"改价":"单品折扣";
   var curV=kind==="qty"?iti.qty:kind==="price"?iti.price:(iti.itemDisc||10);
   showModal("<h2>"+ttl+" · "+esc(iti.name)+"</h2>"
    +'<label class="f"><span>'+(kind==="qty"?"数量":kind==="price"?"新单价（元）":"折扣（折，8=8折，10=不打折）")
    +'</span><input id="item-edit-v" type="number" step="'+(kind==="qty"?"1":"0.1")+'" value="'+curV+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="item-edit-do" data-kind="'+kind
    +'" data-ctx="'+ctx+'" data-k="'+esc(iti.key)+'">确认</button></div>');
   setTimeout(function(){var v=$("#item-edit-v");if(v){v.focus();v.select()}},60);
   break}
 case "item-edit-do":{
   var oe=orderOf(ctx),ite=oe.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var vv=parseFloat(($("#item-edit-v")||{}).value);
   if(!ite||isNaN(vv)){toast("请输入有效数字");break}
   var kd=el.getAttribute("data-kind");
   var _needPerm=kd==="qty"?"op_order":kd==="price"?"op_price":"op_discount";
   if(typeof permCan==="function"&&!permCan(_needPerm)){
    toast("当前职务「"+currentRoleName()+"」没有"
     +(kd==="qty"?"点菜":kd==="price"?"改价":"折扣")+"权限");break}
   if(kd==="qty"){
    if(ite.status!=="new"){toast("已送厨的菜不能直接改数量，用加菜或退菜");break}
    if(Math.round(vv)<=0){doReturnDish(ctx,ite.key,false);break}
    ite.qty=Math.max(0,Math.min(999,Math.round(vv)));
    if(ite.qty<=0)oe.splice(oe.indexOf(ite),1);
    toast(ite.name+" 数量已改");}
   else if(kd==="price"){
    if(vv<0){toast("价格不能为负");break}
    if(vv===0&&ite.price>0&&typeof permCan==="function"&&!permCan("op_giftDish")){
     toast("改价到0元等于赠菜，当前职务没有赠菜权限，请用赠菜或主管授权");break}
    var oldP=ite.price;ite.price=Math.round(vv*100)/100;delete ite.itemDisc;
    opLog((t&&t.waiter)||"收银台（老板）",t&&t.waiter?"服务员":"老板","改价",
     t?t.name:fastLabel(),ite.price,ite.name+" "+money(oldP)+" → "+money(ite.price));
    toast(ite.name+" 已改价 "+money(ite.price));}
   else{
    if(vv<=0||vv>10){toast("折扣填 0-10，如 8 就是 8 折");break}
    if(!ite.origPrice)ite.origPrice=ite.price;
    var _idAmt=Math.round(ite.origPrice*ite.qty*(1-vv/10)*100)/100;
    var _idMsg=discRoundCheck(vv*10,_idAmt,0,0);
    if(_idMsg){toast(_idMsg);break}
    ite.itemDisc=vv;ite.price=Math.round(ite.origPrice*vv/10*100)/100;
    opLog((t&&t.waiter)||"收银台（老板）",t&&t.waiter?"服务员":"老板","改价",
     t?t.name:fastLabel(),ite.price,ite.name+" 单品"+vv+"折 "+money(ite.price));
    toast(ite.name+" 单品"+vv+"折，"+money(ite.price));}
   closeModal();save();render();break}
 case "item-wait":case "item-call":case "item-slow":{
   var oc=orderOf(ctx),itc=oc.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(!itc){toast("先选一道菜");break}
   if(itc.status==="returned"){toast("已退菜不能等叫/叫起");break}
   if(cartServed(itc)){toast(itc.name+" 已上菜，不能等叫/缓上/叫起");break}
   var _sentDish=cartSentLike(itc);
   if(act==="item-wait"){
    itc.waitCall=!itc.waitCall;
    if(itc.waitCall){itc.called=false;itc.slow=false}
    if(_sentDish&&t){var wtc2=ensureTicketCfg(itc.waitCall?"waitcall":"urge");
     if(wtc2.enabled&&wtc2.autoPrint)
      printStationTickets(t,[itc],itc.waitCall?"waitcall":"urge",itc.waitCall?"等叫单":"叫起单")}
    toast(itc.name+(itc.waitCall
     ?(_sentDish?" 已等叫，已打等叫单通知后厨先别做":" 已等叫，送单后厨先别做")
     :(_sentDish?" 已取消等叫，已打叫起单":" 已取消等叫")))}
   else if(act==="item-slow"){
    itc.slow=!itc.slow;if(itc.slow){itc.called=false;itc.waitCall=false}
    if(_sentDish&&itc.slow&&t){var stc=ensureTicketCfg("slow");
     if(stc.enabled&&stc.autoPrint)printStationTickets(t,[itc],"slow","缓上单")}
    toast(itc.name+(itc.slow
     ?(_sentDish?" 已缓上，已打缓上单通知后厨":" 已缓上，送单后厨缓做")
     :" 已取消缓上"))}
   else{
    if(itc.status==="new"&&!itc.waitCall&&!itc.slow){
     toast(itc.name+" 还没送单，先点送单；叫起是等叫/缓上后用的");break}
    var _wasWait=itc.waitCall||itc.slow;
    itc.called=true;itc.slow=false;itc.waitCall=false;
    if(itc.status==="new"){toast(itc.name+" 已取消等叫，送单后厨正常做")}
    else{toast(itc.name+" 已叫起，后厨上菜");
     if(t){var ctc=ensureTicketCfg("urge");
      if(ctc.enabled&&ctc.autoPrint)
       printStationTickets(t,[itc],"urge","叫起单")}}}
   log(act==="item-wait"?"等叫":act==="item-slow"?"缓上":"叫起",itc.name);save();render();break}
 case "milk-spec":S.milkSpec=S.milkSpec||{};S.milkSpec[el.dataset.k]=el.dataset.t;save();render();break;
 case "temp-settings-save":{
   var tpList=[],tpBad=0;
   $$("#tp-rows .tp-row").forEach(function(r,i){
    var nm=r.querySelector(".tp-r-name").value.trim();
    var pr=parseFloat(r.querySelector(".tp-r-price").value)||0;
    var mb=parseFloat(r.querySelector(".tp-r-member").value);
    var taste=r.querySelector(".tp-r-taste").value.trim();
    var method=r.querySelector(".tp-r-method").value.trim();
    var img=r.querySelector(".tp-r-img-url").value.trim()
     ||r.querySelector(".tp-r-img").value;
    if(!nm){if(pr>0||!isNaN(mb)||taste||method||img)tpBad=tpBad||(i+1);return}
    tpList.push({id:r.getAttribute("data-tpid")||uid("tp"),name:nm,
     price:pr,member:isNaN(mb)?0:mb,
     cat:r.querySelector(".tp-r-cat").value,
     taste:taste,method:method,img:img})});
   if(tpBad){toast("第 "+tpBad+" 个预设填了内容没填名称，补上名称或删掉这行");break}
   S.settings.tempDish=$("#set-temp").checked;
   S.settings.tempPresets=tpList;
   tpList.forEach(function(p){
    if(p.cat&&S.cats.indexOf(p.cat)<0)S.cats.push(p.cat)});
   if(tpList.length){S.settings.tempCat=tpList[0].cat||S.settings.tempCat;
    S.settings.tempPrice=tpList[0].price||0;
    S.settings.tempTaste=tpList[0].taste||"";
    S.settings.tempMethod=tpList[0].method||""}
   save();render();
   toast("临时菜设置已保存（"+tpList.length+" 个预设）");break}
 }
}
