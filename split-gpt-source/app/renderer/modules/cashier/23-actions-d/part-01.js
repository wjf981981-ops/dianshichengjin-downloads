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
/* split-gpt: handleOrderDishAct 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
