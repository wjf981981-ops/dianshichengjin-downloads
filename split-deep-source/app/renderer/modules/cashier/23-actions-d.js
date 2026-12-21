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
/* 巨型事件分发拆分第二轮：桌台营业模块动作（原 switch 内分支原样搬出） */
function handleTableBizAct(act,el,id,ctx,t,e){
 switch(act){
 case "go-back":goBack();break;
 case "nav":case "go":{var gv=el.getAttribute("data-v");
   if(gv==="custom"){gv="system";
    if(!window._foldCatSel)window._foldCatSel={};
    window._foldCatSel.system="自定义系统"}
   if(typeof secCan==="function"&&!secCan(gv==="supply"?"group":gv)){
    toast("当前身份没有这个模块权限");break}
   view=gv;if(view==="supply"){view="group";grpTab="supply"}preOrderCtx=null;
   dishQ="";fastQ="";var _gs=$("#globalSearch");if(_gs)_gs.value="";
   if(typeof renderGlobalResults==="function")renderGlobalResults("");if(view!=="biz"){curTable=null;mergeMode="";mergeSel=[]}
   if(view==="apply")applyDoneId="";
   if(view==="tools")toolSel="";
   try{history.replaceState(null,"",view==="apply"?"#apply":location.pathname+location.search)}catch(e2){}
   render();viewTop();requestAnimationFrame(viewTop);break}
 case "go-system":closeModal();view="system";render();break;
 case "area":areaF=el.getAttribute("data-a");selTableId="";expandedTableId="";lastTableClick={id:"",at:0};render();break;
 case "open-now":{var ont=tableById(id);if(ont)openTableModal(ont);break}
 case "transfer-all":{var allOn=el.checked;
   document.querySelectorAll(".transfer-item").forEach(function(x){x.checked=allOn});
   if(allOn)document.querySelectorAll(".transfer-qty").forEach(function(q){
     q.value=q.getAttribute("max")});break}
 case "transfer-dish":transferDishModal();break;
 case "transfer-dish-do":{var srcT=tableById(id),dstT=tableById(window._splitTo);
   if(!srcT||!dstT){toast("桌台不对");break}
   var picks=[].slice.call(document.querySelectorAll(".transfer-item:checked"))
    .map(function(x){var i=+x.getAttribute("data-i");
     var qEl=document.querySelector('.transfer-qty[data-i="'+i+'"]');
     return{i:i,qty:Math.max(1,parseInt(qEl&&qEl.value,10)||1)}})
    .sort(function(a,b){return b.i-a.i});
   if(!picks.length){toast("先勾选要转走的菜");break}
   dstT.order=dstT.order||[];var movedNames=[],movedItems=[];
   picks.forEach(function(pk){var it=srcT.order[pk.i];if(!it)return;
    var q=Math.min(pk.qty,it.qty);
    var movedMoves=splitStkMovesForTransfer(it,q);
    var copy=JSON.parse(JSON.stringify(it));copy.qty=q;
    if(movedMoves)copy._stkMoves=movedMoves;else delete copy._stkMoves;
    var ex=dstT.order.filter(function(y){return y.key===copy.key&&y.status===copy.status&&isGiftItem(y)===isGiftItem(copy)})[0];
    if(ex){ex.qty+=q;mergeStkMovesInto(ex,copy._stkMoves)}
    else{if(dstT.order.some(function(y){return y.key===copy.key}))copy.key=uid("i");dstT.order.push(copy)}
    it.qty-=q;if(it.qty<=0)srcT.order.splice(pk.i,1);
    movedNames.push(copy.name+"×"+q);movedItems.push(copy)});
   if(dstT.status!=="busy"){dstT.status="busy";dstT.people=dstT.people||2;
    dstT.openAt=dstT.openAt||nowT();dstT.openedAt=dstT.openedAt||nowT()}
   srcT.prebillAt="";srcT.prebillSig="";dstT.prebillAt="";dstT.prebillSig="";
   var sentMoved=movedItems.filter(function(x){return cartSentLike(x)});
   if(sentMoved.length){
    var tcT=ensureTicketCfg("return"),colsT=tkCols(tcT);
    var tLines=tkHead(tcT,"转菜单",[["原桌："+tableLabel(srcT),"转到："+dstT.name],
     ["日期："+today(),"时间："+nowT()]],false);
    tLines.push(tkSep(tcT));
    sentMoved.forEach(function(x){
     tLines=tLines.concat(tkKV(x.name+" ×"+x.qty,money(x.price*x.qty),colsT))});
    enqueuePrint(dstT.name+" 转菜单",tLines.join("\n"),"厨房",dstT.area||"",
     {ticketType:"return"})}
   if(!(srcT.order||[]).filter(function(i){return i.status!=="returned"}).length){
    if(srcT.deposit){dstT.deposit=(dstT.deposit||0)+srcT.deposit;
     depositTransferLedger(srcT,dstT,srcT.deposit,"转菜押金转桌")}
    releaseLinks(srcT);srcT.status="free";srcT.order=[];srcT.people=0;
    srcT.deposit=0;srcT.memberId="";srcT.paidAt="";srcT.waiter="";
    srcT.openedAt="";srcT.openedAtISO="";
    if(curTable===srcT.id)curTable=dstT.id}
   log("转菜",tableLabel(srcT)+" → "+dstT.name+" "+movedNames.join("、"));
   save();closeModal();render();
   toast("已转菜到 "+dstT.name+"："+movedNames.join("、"));break}
 case "open-table":{var ot=tableById(id);
   if(ot.status==="busy"&&!pendingLink){toast(ot.name+" 已开台（"+(ot.people||0)+"人"+(ot.openedAt?"，"+ot.openedAt+"开台":"")+"），不能重复开台；改人数请用桌台「改人数」，原订单/押金/开台时间没动");break}
   var _otPpl=parseInt($("#ot-people").value,10);
   if(!(_otPpl>=1)){toast("就餐人数至少填1人，填0人不会自动变2人，也不会收餐具费；填好人数再开台");var _otp=$("#ot-people");if(_otp)_otp.focus();break}
   if(ot.status!=="busy"){ot.order=[];ot.buffetCare=[];ot.buffetSvc=[];ot.buffetPatrol=[];ot.buffetRating=""}ot.status="busy";ot.paidAt="";ot.prebillAt="";ot.prebillSig="";
   ot.people=_otPpl;ot.waiter=$("#ot-waiter").value.trim();
   var _otDepOld=Math.round((+ot.deposit||0)*100)/100;
   var _otDepMethodOld=ot.depositMethod||"现金",_otDepTradeOld=ot.depositTradeNo||"";
   ot.deposit=Math.max(0,Math.round((parseFloat($("#ot-deposit").value)||0)*100)/100);
   ot.depositMethod=($("#ot-deposit-method")||{}).value||"现金";
   ot.depositTradeNo=(($("#ot-deposit-trade")||{}).value||"").trim();
   if(ot.deposit>_otDepOld)
    depositLedgerAdd("收押金",Math.round((ot.deposit-_otDepOld)*100)/100,
     ot.depositMethod,ot.depositTradeNo,"已收",
     {tableId:ot.id,table:ot.name},"开台押金");
   else if(ot.deposit<_otDepOld)
    depositLedgerAdd("退押金",Math.round((_otDepOld-ot.deposit)*100)/100,
     _otDepMethodOld,_otDepTradeOld,"已退",
     {tableId:ot.id,table:ot.name},"开台改小押金退差额");
   ot.openedAt=nowT();ot.openedAtISO=new Date().toISOString();curTable=id;
   ot.memberId=pendingMemberId||ot.memberId||"";pendingMemberId="";
   addTableware(ot,ot.people,$("#ot-tableware")&&$("#ot-tableware").checked);
   syncPerPersonFees(ot);
   if(pendingLink&&pendingLink.main===id){
    applyLink(ot,pendingLink.members.map(tableById).filter(Boolean),true);
    log("联台开台",tableLabel(ot));pendingLink=null}
   opLog(ot.waiter||"收银台（老板）",ot.waiter?"服务员":"老板","开台",ot.name,
    ot.deposit||0,"开台 "+ot.people+" 人"+(ot.deposit?"，押金 "+money(ot.deposit):""));
   closeModal();render();toast(tableLabel(ot)+" 已开台"
    +(ot.memberId&&memberById(ot.memberId)?"，会员 "+memberById(ot.memberId).name:"")+"，点菜吧");break}
 case "back-tables":sentViewTable="";if(curTable)selTableId=curTable;expandedTableId="";curTable=null;lastTableClick={id:"",at:0};render();break;
 case "move-table":{
   var free=S.tables.filter(function(x){return x.id!==t.id&&!x.link});
   showModal("<h2>转台 / 并台</h2>"
    +'<div class="row">'+free.map(function(x){
      var _ok=x.status==="busy"||x.status==="free";
      var _lb=x.status==="busy"?"并台":x.status==="free"?"空闲"
       :x.status==="paid"?"已结账待清台":x.status==="reserved"?"已预订":x.status;
      return '<button class="btn big" data-act="move-to" data-id="'+x.id+'"'
       +(_ok?"":" disabled")+'>'+esc(x.name)+"（"+_lb+"）</button>"}).join("")
    +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true);break}
 case "move-to":{var dest=tableById(id);
   if(!dest||!t||t.status!=="busy"||t.link){toast("本桌不在营业中，不能转台/并台");break}
   if(dest===t||dest.link||dest.locked||tableCheckoutBusy(dest)||tableCheckoutBusy(t)){
    toast(dest.name+" 正在结账/已锁台/已联台，不能转入");break}
   if(dest.status==="paid"){toast(dest.name+" 已结账待清台，先清台再转台（防重复营业额）");break}
   if(dest.status==="reserved"){toast(dest.name+" 已预订，不能转入占用");break}
   if(dest.status!=="busy"&&dest.status!=="free"){toast(dest.name+" 状态不对，不能转入");break}
   var wasBusy=dest.status==="busy";
   var moveItems=JSON.parse(JSON.stringify(t.order||[]));
   var moveFrom={name:t.name};
   /* 并台两入口积分归属一致: 订单页并台/转台与选桌并台(mergeInto)一样
      记 memberOwners, 结账按各桌金额比例分配积分/累计, 不全给主会员 */
   var _moveOwners=mergeOwnersInto(dest,t);
   dest.order=dest.order.concat(t.order);repairOrderKeys(dest.order);dest.status="busy";dest.paidAt="";dest.prebillAt="";dest.prebillSig="";
   dest.deposit=(dest.deposit||0)+(t.deposit||0);
   if(t.deposit>0)depositTransferLedger(t,dest,t.deposit,wasBusy?"并台押金转桌":"转台押金转桌");
   if(!dest.memberId&&t.memberId)dest.memberId=t.memberId;
   dest.memberOwners=_moveOwners;
   if(wasBusy)dest.people=(dest.people||0)+(t.people||0);
   else{dest.people=t.people;dest.waiter=t.waiter;dest.openedAt=t.openedAt;dest.openedAtISO=t.openedAtISO||""}
   if(wasBusy)releaseLinks(t);
   else linkMembers(t).forEach(function(x){x.link=dest.id});
   log(wasBusy?"并台":"转台",t.name+" → "+dest.name);
   t.order=[];t.status="free";t.people=0;t.deposit=0;t.memberId="";t.memberOwners=[];t.paidAt="";t.prebillAt="";t.prebillSig="";curTable=dest.id;
   var mtc=ensureTicketCfg("move");
   if(mtc.enabled&&mtc.autoPrint)
    enqueuePrint((wasBusy?"合台单 ":"转台单 ")+moveFrom.name+"→"+dest.name,
     moveTicketText(moveFrom,dest,wasBusy,moveItems),
     "前台",dest.area,{auto:true,ticketType:"move"});
   closeModal();render();toast((wasBusy?"已并台到 ":"已转到 ")+dest.name);break}
 case "clear-table":
   if(t.order.filter(function(i){return i.status==="sent"}).length&&orderTotal(t.order)>0){
    toast("本桌有未结账菜品，先结账或退菜");break}
   var _clrDep=depositRefundOnClear(t,"清台退押金");
   releaseLinks(t);t.status="free";t.order=[];t.people=0;t.deposit=0;t.memberId="";t.memberOwners=[];t.paidAt="";t.prebillAt="";t.prebillSig="";t.buffetCare=[];t.buffetSvc=[];t.buffetPatrol=[];t.buffetRating="";curTable=null;render();toast("已清台"+(_clrDep?"，退押金 "+money(_clrDep):""));break;
 case "hold-table":
   if(!t.order.length){toast("订单是空的");break}
   S.holds.unshift({id:uid("h"),label:tableLabel(t)+" 挂单",time:nowT(),items:t.order,tableId:t.id,deposit:t.deposit,depositMethod:t.depositMethod||"现金",depositTradeNo:t.depositTradeNo||"",memberId:t.memberId||""});
   releaseLinks(t);t.order=[];t.status="free";t.people=0;t.deposit=0;t.memberId="";t.memberOwners=[];t.paidAt="";t.prebillAt="";t.prebillSig="";curTable=null;view="holds";render();toast("已挂单");break;
 case "hold-del":{var _hdDel=S.holds.filter(function(h){return h.id===id})[0];
   var _hdDep=_hdDel?Math.round((+_hdDel.deposit||0)*100)/100:0;
   if(_hdDep>0)depositLedgerAdd("退押金",_hdDep,_hdDel.depositMethod||"现金",
    _hdDel.depositTradeNo||"","已退",{tableId:_hdDel.tableId||"",table:_hdDel.label||""},
    "删挂单退押金");
   S.holds=S.holds.filter(function(h){return h.id!==id});render();
   toast("挂单已删"+(_hdDep>0?"，退押金 "+money(_hdDep):""));break}
 case "hold-resume":{var hd=S.holds.filter(function(h){return h.id===id})[0];
   if(!hd){render();break}
   if(hd.fast&&S.fastCart.length){toast("当前订单还没结，先挂单或清空再取单");break}
   var ht0=hd.fast?null:(tableById(hd.tableId)||S.tables.filter(function(x){return x.status==="free"})[0]);
   if(!hd.fast&&(!ht0||(ht0.status==="busy"&&(ht0.order||[]).length))){toast("原桌正在营业，先结账或换空桌再取单");break}
   S.holds=S.holds.filter(function(h){return h.id!==id});
   if(hd.fast){S.fastCart=hd.items;view="fast"}
   else{var ht=ht0;
     ht.order=hd.items;ht.status="busy";ht.people=ht.people||2;ht.deposit=Math.round(((+ht.deposit||0)+(+hd.deposit||0))*100)/100;ht.depositMethod=hd.depositMethod||ht.depositMethod||"现金";ht.depositTradeNo=hd.depositTradeNo||ht.depositTradeNo||"";ht.openedAt=ht.openedAt||nowT();ht.openedAtISO=ht.openedAtISO||new Date().toISOString();ht.memberId=hd.memberId||ht.memberId||"";
     curTable=ht.id;view="biz"}
   render();toast("已取单，继续点菜或结账");break}
 case "hold-checkout":{var hd2=S.holds.filter(function(h){return h.id===id})[0];
   if(!hd2){render();break}
   checkoutModal(hd2.items,"hold",hd2.label,hd2.deposit||0,hd2.tableId||"",hd2.id);
   if(co&&hd2.memberId){co.memberId=hd2.memberId;
    var hb=$("#memBar-co");if(hb)hb.innerHTML=memBarInner("co",co.memberId);coRecalc()}
   save();break}
 case "go-caller":_fastCallOpen=false;deviceTab="caller";view="devices";curTable=null;render();break;
 case "unsettled-go-biz":closeModal();view="biz";render();break;
 case "shift-reserve-open":{try{sessionStorage.removeItem("dscj_shift_snooze")}catch(e){}shiftReserveModalIfNeeded();break}
 case "shift-reserve-later":{try{sessionStorage.setItem("dscj_shift_snooze",today()+"|"+currentShiftLabel())}catch(e){}closeModal();render();toast("开班登记先放首页，点横幅补登记");break}
 case "shift-reserve-save":{
   var srAmt=parseFloat(($("#sr-amount")||{}).value);
   if(isNaN(srAmt))srAmt=0;
   if(srAmt<0){toast("备用金不能小于 0，填 0 或正数");break}
   if(!Array.isArray(S.shiftReserves))S.shiftReserves=[];
   S.shiftReserves=S.shiftReserves.filter(function(r){
    return !(r.date===today()&&r.shiftNo===shiftNoToday())});
   S.shiftReserves.unshift({date:today(),shiftNo:shiftNoToday(),
    amount:srAmt,by:loginPersonName()||"",at:nowT()});
   log("开班登记",currentShiftLabel()+" 备用金 "+money(srAmt));
   save();closeModal();render();
   toast("开班登记完成，备用金 "+money(srAmt)+"（不算营业额）");break}
 case "transfer-open":transferModal();break;
 case "transfer-save":{ensureStockCfg();if(stockLockedBlock())break;
   var tri=invById($("#tr-item").value);
   var trq=parseFloat($("#tr-qty").value)||0;
   var trFrom=$("#tr-from").value,trKind=$("#tr-kind").value;
   var trTo=trKind==="本店仓库"?$("#tr-to-wh").value
    :$("#tr-to-store").value.trim();
   if(!tri||trq<=0){toast("选原料并填调拨数量");break}
   if(!trTo){toast("填调入门店");break}
   if(trKind==="本店仓库"&&trFrom===trTo){
    toast("调出仓和调入仓不能是同一个");break}
   var trWhQty=trKind==="本店仓库"?invWhQty(tri,trFrom)
    :r3((tri.batches||[]).filter(function(b){return !b.quarantine
      &&(b.wh||tri.warehouse||"后厨仓")===trFrom})
      .reduce(function(n,b){return n+b.qty},0));
   if(trq>trWhQty){toast(trFrom+" 只有 "+trWhQty+tri.unit
     +"（"+invWhDist(tri)+"）");break}
   var trNo="DB"+localToday().replace(/-/g,"")
    +String(S.transfers.length+1).padStart(2,"0");
   var trAmt=0,trStatus,trAlloc=[];
   if(trKind==="本店仓库"){
    trAmt=invMoveWh(tri,trFrom,trTo,trq,{alloc:trAlloc})||0;
    trStatus="已到仓";
    stockLedgerAdd("调拨出库",tri,-trq,"调拨 "+trNo+" · "
     +trFrom+" → "+trTo,-trAmt,{wh:trFrom,batchAlloc:trAlloc});
    stockLedgerAdd("调拨入库",tri,trq,"调拨 "+trNo+" · "
     +trFrom+" → "+trTo,trAmt,{wh:trTo,batchAlloc:trAlloc})}
   else{
    trAmt=r2(invConsumeWh(tri,trFrom,trq,{alloc:trAlloc}));
    trStatus="已调出";
    stockLedgerAdd("出库",tri,-trq,"调拨 "+trNo+" · "
     +trFrom+" → "+trTo,-trAmt,{wh:trFrom,batchAlloc:trAlloc})}
   var trDoc={id:uid("tr"),no:trNo,
    time:localToday()+" "+nowT(),invId:tri.id,name:tri.name,qty:trq,
    unit:tri.unit,from:trFrom,to:trTo,kind:trKind,amt:trAmt,
    batchAlloc:trAlloc,
    note:$("#tr-note").value.trim(),status:trStatus};
   S.transfers.unshift(trDoc);
   log("调拨",trNo+" "+tri.name+" "+trq+tri.unit+" "
    +trFrom+" → "+trTo);
   save();closeModal();stockTab="transfer";render();
   toast(trKind==="本店仓库"
    ?"已调到 "+trTo+"，"+trFrom+" 扣 "+trq+tri.unit+"、"+trTo+" 加 "+trq+tri.unit
    :"调拨单 "+trNo+" 已调出，等对方签收");break}
 case "transfer-sign":{ensureStockCfg();
   var trs=S.transfers.filter(function(t){return t.id===id})[0];
   if(!trs){toast("调拨单不存在");break}
   if(trs.status!=="已调出"){
    toast(trs.no+" 已"+trs.status+"，不能重复签收");break}
   showModal("<h2>签收调拨单 · "+esc(trs.no)+"</h2>"
    +'<p class="muted">'+esc(trs.name)+" 调出 "+trs.qty+esc(trs.unit)
    +" · "+esc(trs.from)+" → "+esc(trs.to)+"</p>"
    +'<div class="mp-form">'
    +'<label class="f"><span>实收数量</span><input id="tr-recv" type="number" step="0.1" min="0" value="'
    +trs.qty+'"></label>'
    +'<label class="f"><span>签收人</span><input id="tr-signer" value="'
    +esc(loginPersonName()||"")+'"></label>'
    +'<label class="f"><span>短收差额处理（实收少于调出时）</span>'
    +'<select id="tr-short-handle"><option>待查</option>'
    +'<option>退回本店</option><option>报损</option></select></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="transfer-sign-do" data-id="'
    +trs.id+'">确认签收</button></div>',true);break}
 case "transfer-sign-do":{ensureStockCfg();
   var trs2=S.transfers.filter(function(t){return t.id===id})[0];
   if(!trs2){toast("调拨单不存在");break}
   if(trs2.status!=="已调出"){
    toast(trs2.no+" 已"+trs2.status+"，不能重复签收");break}
   trs2.receivedQty=parseFloat($("#tr-recv").value);
   if(isNaN(trs2.receivedQty)||trs2.receivedQty<0)trs2.receivedQty=trs2.qty;
   trs2.receivedQty=Math.min(trs2.receivedQty,trs2.qty);
   trs2.signer=$("#tr-signer").value.trim();
   trs2.signedAt=localToday()+" "+nowT();
   trs2.status="已签收";
   var trShort=transferShortageApply(trs2,
    ($("#tr-short-handle")||{}).value||"待查");
   log("调拨签收",trs2.no+" 实收 "+trs2.receivedQty+trs2.unit
    +" 签收人 "+trs2.signer);
   save();closeModal();render();
   toast(trs2.no+" 已签收，实收 "+trs2.receivedQty+trs2.unit
    +(trShort>0?"，短收 "+trShort+trs2.unit+" · "+trs2.shortageStatus:""));break}
 case "transfer-shortage":{ensureStockCfg();
   var trsh=S.transfers.filter(function(t){return t.id===id})[0];
   if(!trsh||trsh.shortageStatus!=="待查"){
    toast("这张调拨单没有待查短收");break}
   showModal("<h2>处理调拨短收 · "+esc(trsh.no)+"</h2>"
    +'<p class="muted">'+esc(trsh.name)+" 调出 "+trsh.qty+esc(trsh.unit)
    +" · 实收 "+trsh.receivedQty+esc(trsh.unit)
    +" · 短收 "+trsh.shortageQty+esc(trsh.unit)+"</p>"
    +'<label class="f"><span>差额处理</span><select id="tr-short-handle2">'
    +'<option>退回本店</option><option>报损</option>'
    +'<option>待查</option></select></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="transfer-shortage-do" data-id="'
    +trsh.id+'">确认处理</button></div>',true);break}
 case "transfer-shortage-do":{ensureStockCfg();
   var trsh2=S.transfers.filter(function(t){return t.id===id})[0];
   if(!trsh2||trsh2.shortageStatus!=="待查"){
    toast("短收已处理，不能重复处理");break}
   var trHandle=($("#tr-short-handle2")||{}).value||"待查";
   transferShortageApply(trsh2,trHandle);
   save();closeModal();render();
   toast(trsh2.no+" 短收 "+trsh2.shortageQty+trsh2.unit
    +" · "+trsh2.shortageStatus);break}
 case "transfer-undo":{ensureStockCfg();
   var tru=S.transfers.filter(function(t){return t.id===id})[0];
   if(!tru){toast("调拨单不存在或已撤销");break}
   if(tru.status==="已签收"){
    toast(tru.no+" 对方已签收实收 "+tru.receivedQty+tru.unit
     +"，不能撤销调拨；短收差额在调拨单上处理");break}
   if(tru.status!=="已调出"&&tru.status!=="已到仓"){
    toast(tru.no+" 当前"+tru.status+"，不能撤销");break}
   var tri2=invById(tru.invId)||invByName(tru.name);
   if(!tri2){toast("原料已删除，撤销不了，先把原料加回来");break}
   if(tru.status==="已到仓"){
    var _undoAmt=Array.isArray(tru.batchAlloc)&&tru.batchAlloc.length
     ?invUndoMoveWh(tri2,tru.batchAlloc,tru.to,tru.from)
     :invMoveWh(tri2,tru.to,tru.from,tru.qty);
    if(_undoAmt==null){
     toast(tru.to+" 里调入的 "+tru.name+" 批次已不够 "+tru.qty
      +tru.unit+"，撤销不了");break}
    stockLedgerAdd("调拨出库",tri2,-tru.qty,"撤销调拨 "+tru.no,
     -(tru.amt||0),{wh:tru.to,batchAlloc:tru.batchAlloc});
    stockLedgerAdd("调拨入库",tri2,tru.qty,"撤销调拨 "+tru.no,
     tru.amt||0,{wh:tru.from,batchAlloc:tru.batchAlloc})}
   else{
    if(Array.isArray(tru.batchAlloc)&&tru.batchAlloc.length)
     invRestoreMove(tri2,{batchAlloc:tru.batchAlloc},tru.qty);
    else invAdd(tri2,tru.qty,tri2.cost||0,tri2.expire,tru.from);
    stockLedgerAdd("入库",tri2,tru.qty,"撤销调拨 "+tru.no,
     tru.amt||0,{wh:tru.from,batchAlloc:tru.batchAlloc})}
   S.transfers=S.transfers.filter(function(t){return t.id!==id});
   log("撤销调拨",tru.no);save();render();
   toast("调拨已撤销，库存已退回 "+tru.from);break}
 case "area-add":{var an=$("#area-new").value.trim();if(!an){toast("填区域名");break}
   if(S.areas.indexOf(an)>=0){toast("已有这个区域");break}
   S.areas.push(an);render();toast("区域已添加："+an);break}
 case "area-down":{var adi=parseInt(el.getAttribute("data-i"),10);
   if(adi<S.areas.length-1){var atmp=S.areas[adi+1];S.areas[adi+1]=S.areas[adi];S.areas[adi]=atmp}render();break}
 case "area-del":{var ad=el.getAttribute("data-a");
   if(S.tables.some(function(x){return x.area===ad})){toast("这个区域还有桌台，先移走桌台");break}
   S.areas=S.areas.filter(function(a){return a!==ad});
   S.printers.forEach(function(pr){pr.areas=(pr.areas||[]).filter(function(a){return a!==ad})});
   render();break}
 case "area-up":{var ai=parseInt(el.getAttribute("data-i"),10);
   if(ai>0){var tmp=S.areas[ai-1];S.areas[ai-1]=S.areas[ai];S.areas[ai]=tmp}render();break}
 case "fd-table":{var _ftn=el.getAttribute("data-name");
   var _ft=S.tables.filter(function(x){return x.name===_ftn})[0];
   var _fr=S.reservations.filter(function(x){return x.table===_ftn
     &&x.status==="待到店"&&x.date===localToday()})[0];
   if(_fr){reservedInfoModal(_ft,_fr);break}
   if(_ft&&_ft.status!=="busy"&&!_ft.paidAt){
    window._fdSelTable=window._fdSelTable===_ftn?"":_ftn;render();
    if(window._fdSelTable)toast("已选 "+_ftn+"，点下面占座预订或散客开台");break}
   if(_ft)showModal("<h2>"+esc(_ftn)+"</h2><p class=\"muted\">"
    +(_ft.paidAt?"已结账，待清台":(_ft.people?_ft.people+"人 · ":"")
      +money(orderTotal(_ft.order||[])))+"</p>"
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
   break}
 case "fd-area":window._fdArea=el.getAttribute("data-v");render();break;
 case "fd-freeonly":window._fdFreeOnly=!window._fdFreeOnly;render();break;
 case "fd-sel-cancel":window._fdSelTable="";render();break;
 case "fd-book-sel":{var _bs=window._fdSelTable;if(!_bs)break;
   rvDraftForm=Object.assign({},rvDraftForm||{},{table:_bs,date:localToday()});
   window._fdSelTable="";window._resGroupOpen="日常预订";window._resSel="resNew";
   view="reserve";render();toast("已选 "+_bs+"，填客人信息，再点预订");break}
 case "fd-walkin":{var _wk=window._fdSelTable;window._fdSelTable="";
   var _wt=S.tables.filter(function(x){return x.name===_wk})[0];
   if(_wt&&_wt.status!=="busy"){view="biz";render();
     var _wb=document.createElement("button");
     _wb.setAttribute("data-act","open-now");_wb.setAttribute("data-id",_wt.id);
     document.body.appendChild(_wb);_wb.click();_wb.remove()}
   else toast("这桌不能散客开台");break}
 case "fd-go":window._resGroupOpen="日常预订";window._resSel="resMap";
   view="reserve";render();viewTop();break;
 case "fd-new":window._resGroupOpen="日常预订";window._resSel="resNew";
   view="reserve";render();
   var _fdn=document.getElementById("resNew");
   if(_fdn)_fdn.scrollIntoView({block:"start"});break;
 case "fd-clear":window._fdQ="";render();break;
 case "fd-wait-pass":{var _fw=(S.waitCall||[]).filter(function(x){return x.id===id})[0];
   if(_fw){_fw.passed=true;if(_fw.status==="called")_fw.status="waiting";
    log("等位过号",_fw.num+"号 "+_fw.name);render();
    toast(_fw.num+" 号已过号，客人回来点叫号或入座")}break}
  case "go-tq":view="store";tqPrintMode=false;curTable=null;render();
   var tqEl=document.getElementById("tqSection");
   if(tqEl)tqEl.scrollIntoView({behavior:"smooth",block:"start"});break;
 case "go-people":view="people";peopleTab="archive";curTable=null;render();break;
 case "start-biz":view="biz";curTable=null;closeModal();render();
   viewTop();toast("开始营业");break;
 }
}
/* 巨型事件分发拆分第二轮：员工运营模块动作（原 switch 内分支原样搬出） */
function handleStaffOpsAct(act,el,id,ctx,t,e){
 switch(act){
 case "clock-reset":{if(!S.theme)S.theme={};
   S.theme.clock={show:true,bg:(/^#[0-9a-f]{6}$/i.test(S.theme.bg||"")?S.theme.bg:"#F5EFE6"),fg:"#7a5a24",scale:100};
   save();applyClockCfg();render();toast("时间已恢复默认");break}
  case "sys-brand-save":if(brandLocked()){toast("已锁定，管理员登录后才能改");break}
  ensureHqContact();
  S.sysBrand.name=$("#sys-brand-name").value.trim()||"点食成金";
  S.sysBrand.sub=$("#sys-brand-sub").value.trim()||"收银点餐系统";
  if($("#sys-brand-maint"))S.sysBrand.maint=$("#sys-brand-maint").value.trim();
  if($("#sys-brand-hq-phone"))S.sysBrand.hqPhone=$("#sys-brand-hq-phone").value.trim();
  if($("#sys-brand-hq-wechat"))S.sysBrand.hqWechat=$("#sys-brand-hq-wechat").value.trim();
  save();render();toast("系统品牌与总部联系已保存");break;
 case "waiter-add":{
   waiterName=($("#w-name")||{}).value||waiterName;
   waiterTable=($("#w-table")||{}).value||waiterTable;
   var wd=S.dishes.filter(function(d){return d.id===id})[0];if(!wd)break;
   var ex=waiterCart.filter(function(i){return i.dishId===id})[0];
   if(ex)ex.qty++;else waiterCart.push({dishId:id,name:wd.name,price:wd.price,qty:1});
   render();break}
 case "waiter-cat":waiterName=($("#w-name")||{}).value||waiterName;waiterTable=($("#w-table")||{}).value||waiterTable;waiterCat=(waiterCat===el.getAttribute("data-v")?"":el.getAttribute("data-v"));render();break;
 case "waiter-inc":{var wi=waiterCart[+el.getAttribute("data-i")];if(wi)wi.qty++;render();break}
 case "waiter-dec":{var wd2=waiterCart[+el.getAttribute("data-i")];if(wd2){wd2.qty--;if(wd2.qty<=0)waiterCart.splice(+el.getAttribute("data-i"),1)}render();break}
 case "waiter-clear":waiterCart=[];render();break;
 case "waiter-submit":{
   var wT0=Date.now();
   if(!waiterCart.length){toast("先点选菜品");break}
   var wn=($("#w-name").value||"").trim()||"服务员";
   var wt=S.tables.filter(function(t){return t.id===$("#w-table").value})[0];
   if(!wt)break;
    var _wp=parseInt((($("#w-people")||{}).value),10);
   if(wt.status!=="busy"){wt.status="busy";wt.people=_wp>0?_wp:(wt.people||2);wt.openedAt=nowT();wt.openedAtISO=new Date().toISOString();
     addTableware(wt,wt.people,S.settings.tableware);syncPerPersonFees(wt)}
    else if(_wp>0&&_wp!==wt.people)setTablePeople(wt,_wp);
   wt.waiter=wn;
   if(waiterMemberId)wt.memberId=waiterMemberId;
   waiterCart.forEach(function(i){wt.order.push({key:uid("i"),dishId:i.dishId,name:i.name,
    price:i.price,qty:i.qty,note:"服务员点餐·"+wn+(($("#w-note")||{}).value?" · "+$("#w-note").value.trim():""),status:"new"})});
   var _wNews=wt.order.filter(function(i){return i.status==="new"});
   _wNews.forEach(function(i){i.status="sent";i.sentAt=new Date().toISOString()});
   var _wPj=_wNews.length?printKitchenTickets(wt,_wNews):null;
   var lat2=Math.max(1,Date.now()-wT0);
   S.waiterSync.unshift({time:nowT(),waiter:wn,table:wt.name
    +(wt.memberId&&memberById(wt.memberId)?" · 会员"+memberById(wt.memberId).name:""),
    items:waiterCart.map(function(i){return i.name+"×"+i.qty}).join("、"),latency:lat2});
   log("服务员点餐",wn+" "+wt.name+" 本机处理"+lat2+"ms");
   var tmAmt=waiterCart.reduce(function(a,i){return a+i.price*i.qty},0);
   opLog(wn,"服务员","点菜",wt.name,tmAmt,
    "手机点菜下单 "+waiterCart.map(function(i){return i.name+"x"+i.qty}).join("、"));
   var tmX=ensureTerminals().filter(function(x){return x.person===wn})[0];
   if(!tmX){tmX={id:uid("tm"),code:"ZD-"+(S.terminals.length+1),person:wn,role:"服务员",
     account:"服务员账号 · "+wn,device:"服务员手机",os:"点餐App",area:wt.area,table:wt.name,
     status:"idle",activity:"",cartCount:0,cartAmount:0,lastSeenSec:0,loginAt:nowT(),
     loggedIn:true,lastActiveAt:nowT(),network:"店内WiFi",signal:"强",battery:80,
     ip:"192.168.1."+(40+S.terminals.length),todayOrders:0,todayAmount:0};
    S.terminals.push(tmX);
    opLog(wn,"服务员","登录","—",0,"手机登录点餐App")}
   if(tmX){tmX.status="idle";tmX.area=wt.area;tmX.table=wt.name;tmX.cartCount=0;tmX.cartAmount=0;
    tmX.lastSeenSec=0;tmX.todayOrders=(tmX.todayOrders||0)+1;
    tmX.todayAmount=(tmX.todayAmount||0)+tmAmt;
    tmX.loggedIn=true;tmX.lastActiveAt=nowT();
    tmX.activity=""+wt.name+" 下单"}
   announce("order",wt.name+" 服务员 "+wn+" 点餐已同步后厨");
   waiterCart=[];waiterMemberId="";memQ.waiter="";render();
   toast(_wPj&&_wPj.skipped&&_wPj.reason!=="tableware"
    ?"已下单到后厨，但后厨自动打印已关闭，未出单，请到打印记录补打"
    :"已下单到后厨并打后厨单 · 处理 "+lat2+"ms");break}
 case "copy-text":{var ct=el.getAttribute("data-text")||"";
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(ct).then(function(){toast("已复制："+ct)})
     .catch(function(){toast("复制失败，请手动抄："+ct)});
   else toast(ct);break}
 case "ime-save":S.settings.ime=$("#ime-default").value;
   var skm=$("#screen-kb-mode");if(skm)S.settings.screenKb=skm.value;
   save();render();toast("默认输入法已保存");break;
 case "ime-open":kbTarget=$("#ime-test");kbComp="";kbStrokes=0;
   kbMode=S.settings.ime||"pinyin";kbRender();kbTarget.focus();break;
 case "boss-ask":case "boss-ask-send":{
   var q=act==="boss-ask"?el.getAttribute("data-v")
    :($("#boss-ask-input")?$("#boss-ask-input").value.trim():"");
   if(!q){toast("先输入问题");break}
   if(!window._bossChat)window._bossChat=[];
   window._bossChat.push({me:1,text:q});
   window._bossChat.push({me:0,text:bossAnswer(q)});
   render();
   var bc=document.getElementById("bossChat");
   if(bc)bc.scrollIntoView({block:"start"});
   var bl=document.getElementById("bossChatLog");
   if(bl)bl.scrollTop=bl.scrollHeight;break}
 case "boss-voice":{
   var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!SR){toast("当前设备不支持语音识别，请打字问");break}
   var rec=new SR();rec.lang="zh-CN";
   rec.onresult=function(ev){
    var txt=ev.results[0][0].transcript;
    var inp=$("#boss-ask-input");if(inp)inp.value=txt;
    var btn=document.querySelector('[data-act="boss-ask-send"]');
    if(btn)btn.click()};
   rec.onerror=function(){toast("语音识别失败，请打字问")};
   rec.start();toast("请说话…");break}
 case "method-add":{var o7=orderOf(ctx),it7=o7.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var mv=($("#method-new")||{}).value||"";mv=mv.trim().replace(/\s+/g,"");
   if(!mv){toast("先输入自定义做法");break}
   if(it7)applyNote(it7,"method");
   S.settings.customMethods=S.settings.customMethods||[];
   if(S.settings.customMethods.indexOf(mv)<0)S.settings.customMethods.push(mv);
   if(it7){var p7=noteParts(it7);
     if(p7.method.indexOf(mv)<0)it7.note=(it7.note?it7.note+" ":"")+mv;
     noteModal(it7,ctx,"method")}
   save();toast("已添加自定义做法："+mv);break}
 case "method-del":{var o8=orderOf(ctx),it8=o8.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var dn=el.getAttribute("data-n");
   if(it8)applyNote(it8,"method");
   S.settings.customMethods=(S.settings.customMethods||[]).filter(function(x){return x!==dn});
   if(it8){it8.note=(it8.note||"").split(/\s+/).filter(function(w){return w&&w!==dn}).join(" ");
     noteModal(it8,ctx,"method")}
   save();toast("已删除自定义做法："+dn);break}
 case "handover":handoverModal();break;
 case "handover-print-only":{
   var _st3=shiftStats(),_ex3=handoverExtra(),_ht=handoverText(_st3,_ex3);
   window._hoStash=_ex3;_printNowText=_ht;
   log("打印交班单","本班实收 "+money(_st3.paid)+"（只打印，未交班）");save();
   showModal("<h2>交班单预览</h2>"+receiptHtml(_ht)
    +'<div class="foot"><button class="btn" data-act="handover">返回交班</button>'
    +'<button class="btn teal big" data-act="print-now">打印交班单</button></div>',true);
   renderQrs();break}
 case "handover-save":{
   var _hoRes=parseFloat(($("#ho-reserve")||{}).value);
   if(_hoRes<0){toast("备用金不能小于 0，填 0 或正数");break}
   saveHandover(false,false);closeModal();render();break}
 case "handover-undo":{
   if(!isBossRole()){toast("反结班要老板权限，员工不能撤回交班");break}
   var lastHo=lastHandoverToday();
   if(!lastHo){toast("今天还没有交班记录");break}
   if(el.getAttribute("data-confirm")!=="1"){
    el.setAttribute("data-confirm","1");el.textContent="再点一次确认反结班";
    toast("反结班会撤回 "+lastHo.time+" 的交班，恢复上一班次，再点一次确认");break}
   S.handovers=S.handovers.filter(function(h){return h.id!==lastHo.id});
   if(Array.isArray(S.shiftReserves))
    S.shiftReserves=S.shiftReserves.filter(function(r){
     return !(r.date===today()&&r.shiftNo>shiftNoToday())});
   S.bills.forEach(function(b){
    if(billBizDate(b)===today()&&b.shiftNo&&b.shiftNo>shiftNoToday()){
     b.shiftNo=shiftNoToday();b.shift=currentShiftLabel()}});
   log("反结班","老板撤回 "+lastHo.time+" 交班，恢复"+currentShiftLabel());
   opLog(loginPersonName()||"老板","老板","反结班","—",0,
    "撤回 "+lastHo.time+" 交班记录，恢复"+currentShiftLabel());
   save();closeModal();view="biz";render();
   toast("已反结班，恢复"+currentShiftLabel());break}
 case "handover-force":
 case "handover-print":{
   if(el.getAttribute("data-act")==="handover-print"){
    var _hoRes2=parseFloat(($("#ho-reserve")||{}).value);
    if(_hoRes2<0){toast("备用金不能小于 0，填 0 或正数");break}
    window._hoStash=handoverExtra();
    var _st2=shiftStats(),_diff2=handoverCashDiff(_st2,window._hoStash);
    if(_diff2!==0&&!window._hoStash.diffReason){
     toast("现金差额 "+money(_diff2)+"，先选/填现金长短款原因才能交班");break}
    if(unsettledModal("handover"))break}
   if(window._handoverBusy&&Date.now()-window._handoverBusy<5000)break;
   window._handoverBusy=Date.now();
   saveHandover(true,true);autoBackupOnHandover();window._hoStash=null;
   var hml=merchantLoggedStore();
   if(hml){log("交班退出",hml.storeName+" 商户ID "+hml.merchantId);
    opLog(loginPersonName()||hml.account||"商户","商户","交班退出","—",0,"交班完成自动退出，接班人重新登录")}
   setMerchantSession(null);loginSetup=null;loginErr="";
   if(testMode){/* 审计189 等IDB落盘再重载退出测试店 */
    (async function(){try{await flushSaveDone()}catch(e){}
     try{sessionStorage.removeItem("dscj_test_mode")}catch(e){}
     location.reload()})();break}
   closeModal();view="home";render();viewTop();
   toast("交班完成，交班单已打印，请接班人登录");break}
case "review-add":{if(!Array.isArray(S.reviews))S.reviews=[];
var rvText=$("#rv2-text").value.trim();if(!rvText){toast("填评价内容");break}
S.reviews.unshift({id:uid("rv"),platform:$("#rv2-platform").value,
 name:$("#rv2-name").value.trim()||"顾客",
 stars:Math.min(5,Math.max(1,parseInt($("#rv2-stars").value,10)||5)),
 text:rvText,reply:"",time:today()+" "+nowT()});
save();render();revealId("mktWecom");toast("评价已录入");break}
case "review-reply":{var rvr=(S.reviews||[]).filter(function(x){return x.id===id})[0];
var rvIn=$("#rv-reply-"+id);
if(!rvr||!rvIn||!rvIn.value.trim()){toast("填回复内容");break}
rvr.reply=rvIn.value.trim();save();render();revealId("mktWecom");
toast("已回复");break}
   case "people-tab":peopleTab=el.getAttribute("data-v")||"archive";render();break;
 case "opening-open":openingModal();break;
 case "opening-save":{ensureStockCfg();
   var opDate=$("#op-date").value||localToday();
   var opTotal=0,opN=0;
   S.inventory.forEach(function(i){
    var q=parseFloat(($("#op-qty-"+i.id)||{}).value);
    var c=parseFloat(($("#op-cost-"+i.id)||{}).value);
    if(isNaN(q)||q<0)q=0;
    if(isNaN(c)||c<0)c=i.cost||0;
    i.batches=q>0?[{qty:r2(q),price:c,expire:i.expire||"",
     inAt:"期初",wh:i.warehouse||"后厨仓"}]:[];
    i.qty=r2(q);i.cost=c;invSync(i);
    if(q>0){opN++;opTotal+=q*c;
     stockLedgerAdd("期初库存",i,q,"期初建账 "+opDate,r2(q*c))}});
   S.stockOpening={date:opDate,at:localToday()+" "+nowT(),
    total:r2(opTotal),items:opN,by:loginPersonName()||""};
   log("期初建账",opDate+" "+opN+" 种原料 期初值 "+money(opTotal));
   save();closeModal();render();
   toast("期初建账完成："+opN+" 种原料，期初库存值 "+money(opTotal));break}
 case "calc-key":calcPress(el.getAttribute("data-v"));break;
 case "calc-clear":calcExpr="";render();break;
 case "calc-hist":calcExpr=el.getAttribute("data-v")||"";render();break;
 case "calc-hist-clear":calcHist=[];render();toast("计算记录已清");break;
 case "calc-copy":{var cr=calcEval(calcExpr);
   if(cr==null){toast("先算出一个结果再复制");break}
   var ct2=calcFmt(cr).replace(/,/g,"");
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(ct2).then(function(){toast("结果已复制："+ct2)},
     function(){toast("复制没成功，结果是 "+ct2)});
   else toast("结果是 "+ct2);break}
 case "store-save":S.store.name=$("#sys-name").value.trim()||S.store.name;
   S.store.phone=$("#sys-phone").value.trim();S.store.address=$("#sys-addr").value.trim();
   render();toast("店面信息已保存");break;
 case "op-person":opPerson=el.getAttribute("data-v")||"全部";render();
   var opEl=document.getElementById("accountOps");
   if(opEl)opEl.scrollIntoView({block:"start"});break;
 case "op-type":opType=el.getAttribute("data-v")||"全部";render();
   var opEl2=document.getElementById("accountOps");
   if(opEl2)opEl2.scrollIntoView({block:"start"});break;
 case "price-params-save":{
   var pc8=ensurePriceCfg();
   pc8.decimals=parseInt($("#pp-decimals").value,10)||2;
   pc8.taxRate=Math.max(0,parseFloat($("#pp-tax-rate").value)||0);
   pc8.activityOn=$("#pp-activity").checked;pc8.groupOn=$("#pp-group").checked;
   pc8.specOn=$("#pp-spec").checked;
   pc8.packOn=$("#pp-pack").checked;pc8.taxIncluded=$("#pp-tax-included").checked;
   pc8.minQtyOn=$("#pp-min-qty").checked;pc8.maxQtyOn=$("#pp-max-qty").checked;
   pc8.showMemberPrice=$("#pp-show-member").checked;
   log("价格参数","保存价格参数");save();render();toast("价格参数已保存");break}
 case "task-add":{
  ensureReserveCfg();
  var tt=$("#tk-title").value.trim();if(!tt){toast("填任务内容");break}
  S.reserveTasks.unshift({id:uid("rt"),title:tt,type:$("#tk-type").value,
   cust:$("#tk-cust").value.trim(),due:$("#tk-due").value||today(),
   owner:$("#tk-owner").value.trim()||"店长",priority:$("#tk-priority").value,done:false});
  render();toast("任务已添加");break}
 case "task-done":{
  var td=S.reserveTasks.filter(function(x){return x.id===id})[0];
  if(td)td.done=true;render();toast("任务已完成");break}
 case "task-del":
  S.reserveTasks=S.reserveTasks.filter(function(x){return x.id!==id});
  render();toast("任务已删除");break;
 case "sales-target-save":{
  ensureReserveCfg();
  $$("[data-sales-target]").forEach(function(inp){
   var tg=S.salesTargets.filter(function(x){
    return x.name===inp.getAttribute("data-sales-target")})[0];
   if(tg)tg.target=parseFloat(inp.value)||0});
  render();toast("销售目标已保存");break}
 case "boss-trial":S.bossAI.trialStart=today();log("老板AI管家试用","开始 "+S.bossAI.trialDays+" 天");
   render();toast("免费试用已开通，"+S.bossAI.trialDays+" 天内全部功能可用");break;
 case "boss-pay":{var bp2=S.bossAI;
   showModal("<h2>付费解锁老板AI管家</h2>"
    +'<div class="paywall" style="padding:10px 0"><div class="pw-price">'+bp2.price
    +'<span style="font-size:16px;color:var(--muted)"> / '+esc(bp2.period)+"</span></div>"
    +(safeQr(S.store.qr)?'<img loading="lazy" src="'+esc(safeQr(S.store.qr))+'" alt="收款二维码" style="width:170px;height:170px;object-fit:contain;margin:16px auto;display:block">'
      :'<p class="muted">扫码付款</p>')
    +'</div>'
    +'<label class="f"><span>解锁码</span><input id="boss-unlock-code" placeholder="解锁码" aria-label="解锁码"></label>'
    +'<div class="foot"><button class="btn" data-act="close">稍后再说</button>'
    +'<button class="btn pri big" data-act="boss-unlock">确认解锁</button></div>');break}
 case "boss-unlock":
   if(S.bossAI.unlockCode&&$("#boss-unlock-code").value.trim()===S.bossAI.unlockCode){
    S.bossAI.unlocked=true;log("老板AI管家解锁","付费开通");
    closeModal();view="boss";render();toast("解锁成功，老板AI管家全部功能已开通")}
   else toast(S.bossAI.unlockCode?"解锁码不对":"未开通");break;
 case "role-add":{if(!canManagePeople()){toast("没有人员管理权限");break}var rn2=(($("#role-new-name")||{}).value||"").trim();
   if(!rn2){toast("填角色名");break}
   var rnNorm=rn2.replace(/[\s\u200b-\u200f\ufeff]/g,"");
   if(["集团总经理","老板","总经理","老板娘","店长"].indexOf(rnNorm)>=0
    ||roleByName(rnNorm)){toast("这个角色名不能用");break}
   rn2=rnNorm;
   if(roleByName(rn2)){toast("这个角色已存在");break}
   staffRolesEnsure().push({id:uid("role"),name:rn2,builtin:false,
    perms:rolePerms(["biz","chat"],["order"])});
   staffRolesEnsure();save();render();toast("自定义角色「"+rn2+"」已建，勾权限后绑员工");break}
 case "role-del":{if(!canManagePeople()){toast("没有人员管理权限");break}S.staffRoles=staffRolesEnsure().filter(function(r){return r.id!==id});
   save();render();toast("角色已删除");break}
 case "role-use":{if(!canManagePeople()){toast("没有人员管理权限");break}var ru=roleById(id);if(!ru)break;
   _rolePreview=ru.name;try{ipcSessionSync()}catch(e){}view="home";render();viewTop();
   toast("正在预览「"+ru.name+"」职务，没权限的模块已隐藏，点顶部条退出预览");break}
 case "role-preview-exit":rolePreviewExit();break;
 case "cx-popup-read":{var cpr=(cxEnsure().msgs["g:gall"]||[])
    .filter(function(m){return m.id===id})[0];
   if(cpr){cpr.readBy=cpr.readBy||[];
    if(cpr.readBy.indexOf("me")<0)cpr.readBy.push("me");save()}
   closeModal();render();
   setTimeout(cxGroupPopupCheck,300);break}
 case "cx-popup-later":closeModal();break;
 case "cx-popup-go":closeModal();view="chat";cxTab="chat";cxConv="g:gall";
   cxMarkRead("g:gall");render();break;
 case "cx-catchup":{var cn=cxCatchUp();render();
   toast(cn?("补收完成，"+cn+" 条集团消息未读"):"补收完成，没有未读集团消息");break}
 case "demo-clear":demoClearConfirm();break;
 case "demo-clear-do":doClearDemoData();break;
 case "formal-biz":formalBizConfirm();break;
 case "formal-clear-do":doFormalBiz(true);break;
 case "formal-direct-do":doFormalBiz(false);break;
 case "demo-restore":restoreDemoConfirm();break;
 case "demo-restore-do":doRestoreDemo();break;
 case "full-reset":fullResetConfirm();break;
 case "full-reset-do":doFullReset();break;
 }
}
/* 巨型事件分发拆分第二轮：客情短信模块动作（原 switch 内分支原样搬出） */
function handleCustSmsAct(act,el,id,ctx,t,e){
 switch(act){
  case "sms-checkout-toggle":{S.settings.smsCheckout=el.checked;save();toast(el.checked?"结账短信已开，会员结账后自动发送":"结账短信已关");break}
  case "sms-open":{var n=parseInt(el.getAttribute("data-v"),10)||0,pr=parseFloat(el.getAttribute("data-price"))||0;
    if(n>0){if(!Array.isArray(S.smsApplications))S.smsApplications=[];
     S.smsApplications.unshift({id:uid("smsapp"),count:n,price:pr,unit:0.08,channel:"商家申请（真支付未接通）",status:"待总部开通",time:new Date().toISOString().slice(0,16).replace("T"," ")});
     save();render();
     showModal("<h2>短信套餐申请已提交</h2>"
      +'<p>真支付未接通，这次<b>没有加额度</b>。申请：'+n+' 条 · '+pr+'。</p>'
      +'<p class="muted">请线下付款后联系总部/服务商，由总部开通加额度；开通前剩余短信不变。</p>'
      +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}break}
case "douyin-save":{
   S.douyin={appId:$("#dy-appid").value.trim(),secret:($("#dy-secret").value.trim()||(S.douyin&&S.douyin.secret)||""),
    account:$("#dy-account").value.trim(),publishTime:$("#dy-time").value||"11:30",
    template:$("#dy-template").value.trim(),coupon:parseFloat($("#dy-coupon").value)||0,
    autoPublish:$("#dy-auto").checked,autoActivity:$("#dy-act").checked,
    leads:$("#dy-leads").checked};
   render();toast("抖音配置已保存");break}
 case "douyin-publish":{
   var title=(S.douyin.template||"").replace("{店名}",S.store.name);
   S.douyinQueue.unshift({time:today()+" "+nowT(),title:title,status:"待发布（预留接口）"});
   log("抖音发布队列",title);render();
   toast("宣传视频已记入本机队列（抖音未接通，未发布）");break}
 case "douyin-activity":{
   S.douyinQueue.unshift({time:today()+" "+nowT(),
    title:"自动活动：新客券 "+S.douyin.coupon+" + 团购引流",status:"待上线（预留接口）"});
   log("抖音自动活动","新客券"+S.douyin.coupon);render();
   toast("抖音活动已记入本机队列（抖音未接通，未上线）");break}
 case "wechat-save":S.wechat.miniAppId=$("#wx-mini-id").value.trim();
   if($("#wx-mini-secret").value.trim())S.wechat.miniSecret=$("#wx-mini-secret").value.trim();
   S.wechat.mpAppId=$("#wx-mp-id").value.trim();
   if($("#wx-mp-secret").value.trim())S.wechat.mpSecret=$("#wx-mp-secret").value.trim();
   if($("#wx-mp-token").value.trim())S.wechat.mpToken=$("#wx-mp-token").value.trim();
   S.wechat.tplOrder=$("#wx-tpl-order").value.trim();
   S.wechat.tplPay=$("#wx-tpl-pay").value.trim();
   S.wechat.tplMember=$("#wx-tpl-member").value.trim();
   S.wechat.tplQueue=$("#wx-tpl-queue").value.trim();
   log("微信对接配置","已保存");render();toast("微信对接配置已保存");break;
 case "wechat-test":{var w=S.wechat,items=[
    ["小程序 AppID",/^wx[0-9a-f]{16}$/i.test(w.miniAppId)],
    ["小程序密钥",w.miniSecret.length>=16],
    ["公众号 AppID",/^wx[0-9a-f]{16}$/i.test(w.mpAppId)],
    ["公众号密钥",w.mpSecret.length>=16],
    ["服务器 Token",!!w.mpToken],
    ["消息模板 ID",!!(w.tplOrder&&w.tplPay&&w.tplMember&&w.tplQueue)]];
   var okN=items.filter(function(x){return x[1]}).length;
   showModal("<h2>微信对接</h2>"
    +items.map(function(x){return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="grow">'
      +x[0]+'</span><span class="badge '+(x[1]?"b-free":"b-busy")+'">'+(x[1]?"已配置":"未配置")+"</span></div>"}).join("")
    +'<p class="muted">完整度 '+okN+" / "+items.length
    +"。全部填好后，正式版服务器即可开通扫码点餐、会员与模板推送。</p>"
    +'<div class="foot"><button class="btn pri" data-act="close">关闭</button></div>');break}
 case "wechat-push":{var kind=el.getAttribute("data-kind");
   S.wechat.pushLog.unshift({t:nowT(),kind:kind});
   S.wechat.pushLog=S.wechat.pushLog.slice(0,50);
   log("微信模板推送",kind);save();
   toast(kind+"通知已记入本机队列（微信未接通，未发送）");render();break}
case "wecom-save":{if(!S.mktExtra)S.mktExtra={};
S.mktExtra.wecomCorp=$("#wecom-corp").value.trim();
S.mktExtra.wecomAgent=$("#wecom-agent").value.trim();
S.mktExtra.wecomGroup=$("#wecom-group").value.trim();
S.mktExtra.wecomWelcome=$("#wecom-welcome").checked;
S.mktExtra.wecomTag=$("#wecom-tag").checked;
save();render();revealId("mktWecom");toast("企微设置已保存（企业微信未授权）");break}
case "sms-marketing-send":{ensureMemberCfg();ensureSmsAccount();
if(!S.mktExtra)S.mktExtra={};
var smText=$("#smsm-text").value.trim();
if(!smText){toast("填短信内容");var _smt=$("#smsm-text");if(_smt)_smt.focus();break}
S.mktExtra.smsText=smText;
var smAud=$("#smsm-aud").value;
var smTgts=(smAud==="all"?S.members
 :S.members.filter(function(m){return m.level===smAud.slice(6)}))
 .filter(function(m){return m.phone});
smTgts.forEach(function(m){
 S.smsQueue.unshift({id:uid("sms"),time:today()+" "+nowT(),phone:m.phone,
  text:smText,status:"待发送（短信未接通）"})});
if(!smTgts.length){toast("这个人群没有可发短信的会员");break}
save();render();revealId("mktWecom");
toast("已排 "+smTgts.length+" 条营销短信（短信通道未接通，待发送）");break}
 case "sms-phone-add":{var raw=($("#sms-add-phone")||{}).value||"";
   var parts=raw.split(/[\s,，;；]+/).filter(Boolean),added=0,bad=[];
   parts.forEach(function(x){var ph=x.replace(/-/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
    if(!/^1[3-9]\d{9}$/.test(ph)){bad.push(x);return}
    if(_smsExtraPhones.indexOf(ph)<0){_smsExtraPhones.push(ph);added++}});
   render();revealId("memberSms");
   toast(added?"已添加 "+added+" 个手机号":"没有添加"+(bad.length?"，号码不对："+bad.join(" "):"（重复或为空）"));break}
 case "sms-phone-del":{_smsExtraPhones=_smsExtraPhones.filter(function(x){return x!==el.getAttribute("data-v")});
   render();revealId("memberSms");break}
 case "sms-tpl-save":{
   $$(".sms-tpl").forEach(function(inp){
     var ti=parseInt(inp.getAttribute("data-i"),10);
     if(S.smsTemplates[ti])S.smsTemplates[ti].text=inp.value.trim()});
   save();toast("短信模板已保存");break}
 case "cust-add":{
  ensureReserveCfg();
  var cn=$("#cf-name").value.trim();if(!cn){toast("填客户姓名");break}
  S.custFiles.unshift({id:uid("cf"),name:cn,phone:$("#cf-phone").value.trim(),
   company:$("#cf-company").value.trim(),title:$("#cf-title").value.trim(),
   level:$("#cf-level").value,tags:$("#cf-tags").value.trim(),
   anniversary:$("#cf-ann").value.trim(),taboo:$("#cf-taboo").value.trim(),
   pref:$("#cf-pref").value.trim(),owner:$("#cf-owner").value.trim()||"店长",
   source:$("#cf-source").value,credit:parseInt($("#cf-credit").value,10)||90,
   noShow:0,cancelCount:0,visitCount:0,totalSpent:0,risk:"正常",
   lastVisit:"",lastFollow:""});
  render();toast("客户档案已保存："+cn);break}
 case "cust-book":{
  ensureReserveCfg();
  var cb=S.custFiles.filter(function(x){return x.id===id})[0];if(!cb)break;
  rvDraftForm=Object.assign({},rvDraftForm||{},{name:cb.name,phone:cb.phone,
   sales:cb.owner,note:cb.pref||"",sign:cb.company||"",date:resDate});
  closeModal();preOrderCtx=null;view="reserve";render();
  var nb=document.getElementById("resNew");
  if(nb)nb.scrollIntoView({behavior:"smooth",block:"start"});
  toast(cb.name+" 订座：填时间人数桌台，可预点菜");break}
 case "cust-follow":{
  ensureReserveCfg();
  var cf2=S.custFiles.filter(function(x){return x.id===id})[0];if(!cf2)break;
  cf2.lastFollow=today();
  S.reserveTasks.unshift({id:uid("rt"),title:"回访"+cf2.name+"（"+cf2.level+"，偏好 "
   +(cf2.pref||"—")+"）邀约订座",type:custRiskLabel(cf2)[0]==="正常"?"回访":"风控回访",
   cust:cf2.name,due:today(),owner:cf2.owner,priority:"高",done:false});
  render();toast("已生成 "+cf2.name+" 跟进任务，归属 "+cf2.owner);break}
 case "cust-sms":{
  ensureReserveCfg();
  var cs2=S.custFiles.filter(function(x){return x.id===id})[0];if(!cs2)break;
  smsEnqueue({time:today()+" "+nowT(),phone:cs2.phone||"未留电话",name:cs2.name,
   text:cs2.name+"您好，"+(S.store.name||"本店")+"为您留了靠窗/包间好位置，"
    +"近期订座报手机号优先安排，恭候光临。",kind:"客情邀约",status:"已加入发送队列"});
  cs2.lastFollow=today();render();toast("邀约短信已加入队列："+cs2.name);break}
 case "cust-black":case "cust-unblack":{
  ensureReserveCfg();
  var ck=S.custFiles.filter(function(x){return x.id===id})[0];if(!ck)break;
  if(act==="cust-black"){ck.risk="黑名单";
   S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),cust:ck.name,phone:ck.phone,
    type:"手动拉黑",detail:"信用 "+ck.credit+" 分，爽约 "+ck.noShow+" 次",
    action:"订座必须先收押金"});
   toast(ck.name+" 已拉黑，订座必须先收押金")}
  else{ck.risk="正常";if(ck.credit<S.reserveCfg.creditMin)ck.credit=S.reserveCfg.creditMin;
   ck.noShow=0;toast(ck.name+" 已解除黑名单，信用分恢复到 "+ck.credit)}
  render();break}
 case "cust-reclaim":{
  ensureReserveCfg();
  var leaver=$("#cf-leaver").value.trim(),receiver=$("#cf-receiver").value.trim()||"店长";
  if(!leaver){toast("填离职员工姓名");break}
  var nC=0,nR=0,nT=0;
  S.custFiles.forEach(function(c){if(c.owner===leaver){c.owner=receiver;nC++}});
  S.reservations.forEach(function(r){
   if(r.sales===leaver&&r.status==="待到店"){r.sales=receiver;nR++}});
  S.reserveTasks.forEach(function(t){
   if(t.owner===leaver&&!t.done){t.owner=receiver;nT++}});
  var detail="客户"+nC+"位 · 待到店预订"+nR+"单 · 任务"+nT+"条";
  S.reclaimLogs.unshift({id:uid("rc"),time:today()+" "+nowT(),leaver:leaver,
   receiver:receiver,count:nC,detail:detail});
  log("客户资源回收",leaver+" -> "+receiver+" "+detail);
  render();toast("已回收 "+leaver+" 的资源到 "+receiver+"："+detail);break}
 case "sms-recharge":
   smsRechargeModal(parseInt(el.getAttribute("data-count"),10)||0,
    parseFloat(el.getAttribute("data-amount"))||0);break;
 case "sms-recharge-custom":{var sc=parseInt(($("#sms-custom-count")||{}).value,10)||0;
   if(sc<10){toast("自定义充值至少填 10 条");break}
   smsRechargeModal(sc,Math.round(sc*10)/100);break}
 case "sms-recharge-do":{var sa=ensureSmsAccount();
   var sCount=parseInt(el.getAttribute("data-count"),10)||0;
   var sAmt=parseFloat(el.getAttribute("data-amount"))||0;
   var sPay=($("#sms-pay-method")||{}).value||"微信";
   if(sCount<=0){toast("充值条数不对");break}
   if(!Array.isArray(S.smsApplications))S.smsApplications=[];
    S.smsApplications.unshift({id:uid("smsapp"),count:sCount,price:sAmt,unit:0.08,
     channel:"商家申请（真支付未接通·线下"+sPay+"）",status:"待总部开通",
     time:today()+" "+nowT()});
    log("短信开通申请",sCount+" 条 "+money(sAmt)+" 线下"+sPay+"，待总部开通，剩余 "+sa.balance+" 条");
    save();view="system";render();
    showModal("<h2>短信充值申请已提交</h2>"
     +'<p>真支付未接通，这次<b>没有加额度</b>。申请：'+sCount+' 条 · '+money(sAmt)+'。</p>'
     +'<p class="muted">请线下用'+esc(sPay)+'付款后联系总部/服务商，由总部开通加额度；开通前剩余 '+sa.balance+' 条不变。</p>'
     +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>');break}
 case "rfm-seg":memSegSel=id||"全部";render();break;
 case "rfm-coupon":{ensureMemberCfg();
   var rcN=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)}).length;
   showModal("<h2>给「"+esc(memSegSel)+"」发券（"+rcN+" 人）</h2>"
    +'<div class="cols"><label class="f"><span>券金额（元）</span>'
    +'<input id="rfm-amt" type="number" min="0" value="15"></label>'
    +'<label class="f"><span>使用门槛（元）</span>'
    +'<input id="rfm-th" type="number" min="0" value="100"></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rfm-coupon-do">确认发券</button></div>');break}
 case "rfm-coupon-do":{ensureMemberCfg();
   var rcAmt=parseFloat(($("#rfm-amt")||{}).value)||0;
   var rcTh=parseFloat(($("#rfm-th")||{}).value)||0;
   if(rcAmt<=0){toast("填发券金额");break}
   var rcTargets=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)});
   rcTargets.forEach(function(m){
    issueCouponTo(m,{name:"圈人券 满"+rcTh+"减"+rcAmt,
     amount:rcAmt,threshold:rcTh},"RFM圈人")});
   log("RFM发券",memSegSel+" "+rcTargets.length+"人 满"+rcTh+"减"+rcAmt);
   closeModal();render();
   toast("已给「"+memSegSel+"」"+rcTargets.length+" 位会员发券");break}
 case "rfm-sms":{ensureMemberCfg();
   var rsN0=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)}).length;
   showModal("<h2>给「"+esc(memSegSel)+"」发短信（"+rsN0+" 人）</h2>"
    +'<label class="f"><span>短信内容（{姓名} {店名} 自动替换）</span>'
    +'<textarea id="rfm-sms-text" rows="3">{姓名}，{店名}为您准备了专属优惠，欢迎到店。</textarea></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rfm-sms-do">确认发送</button></div>');break}
 case "rfm-sms-do":{ensureMemberCfg();
   var rsText=($("#rfm-sms-text")||{}).value||"";
   if(!rsText.trim()){toast("填短信内容");break}
   var rsTargets=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)});
   var rsN=sendMemberSms(rsTargets,rsText,"RFM圈人");
   closeModal();render();
   toast(rsN?"短信已进入发送队列 "+rsN+" / "+rsTargets.length+" 条（短信未接通，待发送），记录在会员短信里":"手机号不对或短信余额不足，看会员短信记录");break}
 case "wake-save":{ensureMemberCfg();
   S.memberRules.wakeDays=parseInt(($("#wk-days")||{}).value,10)||30;
   S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
   S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0;
   render();toast("沉睡唤醒设置已保存");break}
 case "wake-coupon":{ensureMemberCfg();
   if($("#wk-days")){S.memberRules.wakeDays=parseInt($("#wk-days").value,10)||30;
    S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
    S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0}
   var wkDays=S.memberRules.wakeDays||30;
   var wkTargets=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&memDaysSince(memBillStats(m).last||m.joinedAt)>=wkDays});
   if(!wkTargets.length){render();revealId("memberWake");
    toast("没有符合天数的沉睡会员（"+wkDays+" 天没来）");break}
   var _wkName="沉睡唤醒券 满"+(S.memberRules.wakeCouponTh||0)
     +"减"+(S.memberRules.wakeCouponAmt||0),_wkNew=0,_wkSkip=0;
   wkTargets.forEach(function(m){
    if((m.coupons||[]).some(function(c){return !c.used&&c.name===_wkName})){_wkSkip++;return}
    issueCouponTo(m,{name:_wkName,
     amount:S.memberRules.wakeCouponAmt||0,
     threshold:S.memberRules.wakeCouponTh||0},"沉睡唤醒");_wkNew++});
   log("沉睡唤醒发券",_wkNew+"人");
   render();revealId("memberWake");
   toast("唤醒券新发 "+_wkNew+" 人"+(_wkSkip?"，已有未用唤醒券跳过 "+_wkSkip+" 人":""));break}
 case "wake-sms":{ensureMemberCfg();
   if($("#wk-days")){S.memberRules.wakeDays=parseInt($("#wk-days").value,10)||30;
    S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
    S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0}
   var wsDays=S.memberRules.wakeDays||30;
   var wsTargets=S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&memDaysSince(memBillStats(m).last||m.joinedAt)>=wsDays});
   var wsText="{姓名}，{店名}想您了：唤醒券满"+(S.memberRules.wakeCouponTh||0)
    +"减"+(S.memberRules.wakeCouponAmt||0)+"已到账，回来尝尝新菜。";
   if(!wsTargets.length){render();revealId("memberWake");
    toast("没有符合天数的沉睡会员（"+wsDays+" 天没来）");break}
   var wsN=sendMemberSms(wsTargets,wsText,"沉睡唤醒");
   render();revealId("memberWake");
   toast(wsN?"唤醒短信已进入发送队列 "+wsN+" / "+wsTargets.length+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");break}
 case "sms-rec-search":smsRecQ=($("#sms-rec-q")||{}).value||"";
   smsRecType=($("#sms-rec-type")||{}).value||"全部类型";
   smsRecStatus=($("#sms-rec-status")||{}).value||"全部状态";
   render();
   var sre=document.getElementById("memberSms");
   if(sre)sre.scrollIntoView({behavior:"smooth",block:"start"});break;
 case "sms-rec-clear":smsRecQ="";smsRecType="全部类型";smsRecStatus="全部状态";
   render();break;
 case "sm-switch":salesMgrSel=($("#sm-sel")||{}).value||"";render();
   var sme=document.getElementById("resSalesMgr");
   if(sme)sme.scrollIntoView({block:"start"});break;
 case "sm-target-save":{ensureReserveCfg();
   var smMe=salesMgrCurrent();
   var smT=parseFloat(($("#sm-target")||{}).value)||0;
   var smRow=S.salesTargets.filter(function(x){return x.name===smMe})[0];
   if(smRow)smRow.target=smT;
   else S.salesTargets.push({name:smMe,target:smT});
   log("销售经理目标",smMe+" 月目标 "+smT);
   save();render();toast(smMe+" 月目标已保存 "+money(smT)+"，业绩完成率已刷新");break}
 case "sm-invite":{ensureReserveCfg();
   var siMe=salesMgrCurrent();
   var siCust=S.custFiles.filter(function(c){
    return c.owner===siMe&&custRiskLabel(c)[0]!=="黑名单"});
   siCust.forEach(function(c){
    smsEnqueue({time:today()+" "+nowT(),phone:c.phone,name:c.name,
     text:c.name+"您好，我是"+S.store.name+"销售经理"+siMe
      +"，为您留了包间优惠，欢迎订座，偏好已按"+(c.pref||"您的习惯")+"安排。",
     kind:"销售邀约"});
    S.inviteLogs.unshift({id:uid("iv"),cust:c.name,event:"销售邀约",
     date:today(),time:nowT(),table:"",template:"邀约",status:"已发送",by:siMe});
    c.lastFollow=today()});
   log("销售邀约",siMe+" 邀约名下客户 "+siCust.length+" 位");
   save();render();toast("已邀约名下 "+siCust.length+" 位客户，短信进发送记录");break}
 case "sm-follow":{ensureReserveCfg();
   var sfMe=salesMgrCurrent(),sfN=0;
   S.custFiles.filter(function(c){return c.owner===sfMe}).forEach(function(c){
    var gap=c.lastVisit?Math.floor((new Date()-new Date(c.lastVisit))/86400000):99;
    if(gap>=7||c.anniversary){
     S.reserveTasks.unshift({id:uid("rt"),
      title:"回访"+c.name+(c.anniversary?"（纪念日"+c.anniversary+"）":"（"+gap+"天未到店）"),
      type:"回访",cust:c.name,due:today(),owner:sfMe,priority:"普通",done:false});
     sfN++}});
   save();render();toast("已生成 "+sfN+" 条回访任务");break}
 case "sm-reclaim":{ensureReserveCfg();
   var srMe=salesMgrCurrent();
   var others=salesManagers().filter(function(n){return n!==srMe});
   showModal("<h2>离职回收 · "+esc(srMe)+"</h2>"
    +'<p class="muted">名下客户、待到店预订、未完成任务转给接收销售经理。</p>'
    +'<label class="f"><span>接收人</span><select id="sm-receiver">'
    +others.map(function(n){return "<option>"+esc(n)+"</option>"}).join("")
    +'</select></label><div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="sm-reclaim-do">确认回收转出</button></div>');break}
 case "sm-reclaim-do":{ensureReserveCfg();
   var srdMe=salesMgrCurrent(),srdTo=($("#sm-receiver")||{}).value||"";
   if(!srdTo){toast("选接收人");break}
   var srdC=0,srdR=0,srdT=0;
   S.custFiles.forEach(function(c){if(c.owner===srdMe){c.owner=srdTo;srdC++}});
   S.reservations.forEach(function(r){
    if(r.sales===srdMe&&r.status==="待到店"){r.sales=srdTo;srdR++}});
   S.reserveTasks.forEach(function(t){
    if(t.owner===srdMe&&!t.done){t.owner=srdTo;srdT++}});
   S.reclaimLogs.unshift({id:uid("rc"),time:today()+" "+nowT(),
    leaver:srdMe,receiver:srdTo,count:srdC,
    detail:"客户"+srdC+"位 · 待到店预订"+srdR+"单 · 任务"+srdT+"条"});
   log("销售离职回收",srdMe+" → "+srdTo+" 客户"+srdC);
   salesMgrSel=srdTo;closeModal();save();render();
   toast("已回收转出：客户"+srdC+"位、预订"+srdR+"单、任务"+srdT+"条 → "+srdTo);break}
 }
}
/* 巨型事件分发拆分第二轮：云端集团商户模块动作（原 switch 内分支原样搬出） */
function handleCloudGroupAct(act,el,id,ctx,t,e){
 switch(act){
 case "apply-open":{var at=el.getAttribute("data-t");if(at)applyType=at;
   applyDoneId="";view="apply";curTable=null;mergeMode="";mergeSel=[];
   try{history.replaceState(null,"","#apply")}catch(e2){}
   render();viewTop();break}
 case "merchant-login":merchantLogin();break;
 case "merchant-account":{
   var mx=merchantLoggedStore();if(!mx){render();break}
   showModal("<h2>商户账号</h2>"
    +'<div class="info-grid">'
    +'<div><span>门店</span><b>'+esc(mx.storeName)+'</b></div>'
    +'<div><span>商户ID</span><b>'+esc(mx.merchantId)+'</b></div>'
    +'<div><span>账号</span><b>'+esc(mx.account)+'</b></div>'
    +'<div><span>到期</span><b>'+(isTestStore(mx)?"永不过期":esc(mx.expire||"—"))+'</b></div></div>'
    +(testMode?'<p class="muted">测试店演示数据，和真实门店完全隔离。</p>':"")
    +(maintActive()?'<p class="muted">平台维护中 · '+esc(maintSession.operator||"罗夏")
      +' · 剩余 '+maintMinutesLeft()+' 分钟 · 已记操作日志</p>':"")
    +'<div class="row" style="margin-top:14px"><span>登录人</span>'
    +'<span class="lp-preview" style="margin:0;padding:8px 14px">'
    +loginChipInner(loginProfile()||{},loginPersonName())+'</span>'
    +(window._mustChangePass?"":'<button class="btn" data-act="login-profile">设置名字 / 头像 / 表情</button>')+'</div>'
    +'<h3 style="margin:18px 0 10px">修改登录密码</h3>'
    +'<label class="f"><span>当前密码</span><input id="mp-old" type="password" autocomplete="current-password"></label>'
    +'<label class="f"><span>新密码（至少 6 位）</span><input id="mp-new" type="password" autocomplete="new-password"></label>'
    +'<label class="f"><span>再输一次新密码</span><input id="mp-new2" type="password" autocomplete="new-password"></label>'
    +'<div class="foot"><span class="grow"></span>'
    +(window._mustChangePass?'<span class="muted">先改默认密码，改完自动关闭</span>'
      :'<button class="btn" data-act="close">关闭</button>')
    +'<button class="btn pri big" data-act="merchant-pass-save">保存新密码</button></div>');
   break}
 case "merchant-pass-save":{
   if(testMode){toast("测试账号密码固定，不能改");break}
   if(maintActive()){toast("平台维护中不能改商户密码");break}
   var mp=merchantLoggedStore();if(!mp){closeModal();render();break}
   var oldPw=$("#mp-old").value,newPw=$("#mp-new").value,newPw2=$("#mp-new2").value;
   if(!merchantPassVerify(String(mp.merchantId),oldPw,mp.passHash)){
    toast("当前密码不对");$("#mp-old").focus();break}
   if(newPw.length<6){toast("新密码至少 6 位");$("#mp-new").focus();break}
   if(newPw!==newPw2){toast("两次新密码不一样");$("#mp-new2").focus();break}
   if(newPw===oldPw||merchantPassVerify(String(mp.merchantId),newPw,"h:fc83f5dc")){toast("新密码不能用默认密码");break}
   mp.passHash=merchantPassHash(String(mp.merchantId),newPw);mp.passChanged=1;delete mp._defaultPass;window._mustChangePass=0;
   log("商户改密码",mp.storeName+" 商户ID "+mp.merchantId);
   flushSave();closeModal();toast("登录密码已修改，下次登录用新密码");break}
 case "merchant-logout-confirm":{
   var mc=merchantLoggedStore();if(!mc){render();break}
   showModal('<div class="logout-card"><div class="logout-seal" aria-hidden="true">点</div>'
    +"<h2>退出系统？</h2>"
    +'<p class="logout-sub">'+((rememberedFill()||{}).pw
     ?"退出后回到商户登录页，账号密码已填好，点「登录」就能进来。"
     :"退出后回到商户登录页，输入商户ID、账号和密码就能进来。")+'</p>'
    +'<div class="logout-info"><div><span>门店</span><b>'+esc(mc.storeName)+'</b></div>'
    +'<div><span>商户ID</span><b>'+esc(mc.merchantId)+'</b></div>'
    +'<div><span>账号</span><b>'+esc(mc.account)+'</b></div></div>'
    +'<p class="logout-safe">✓ 营业数据保存在本机，退出不会丢</p>'
    +'<button class="btn big" data-act="upgrade-open" style="width:100%;min-height:56px;font-size:17px;border-radius:16px;margin:0 0 12px;background:#fff;color:#b8860b;border:1.5px solid #c9a86a;font-weight:900">点我升级</button>'
    +'<div class="logout-actions"><button class="btn pri big" data-act="close">继续营业</button>'
    +'<button class="btn danger big" data-act="merchant-logout">确认退出</button></div></div>');
   break}
 case "merchant-logout":{
   _rolePreview=null;
   var ml=merchantLoggedStore();
   if(maintActive()){
    log("平台维护退出",(maintSession.operator||"罗夏")+" 退出维护"
     +(ml?" · "+ml.storeName+" 商户ID "+ml.merchantId:""));
    opLog(maintSession.operator||"罗夏","平台总账号","退出","—",0,"平台维护退出，商户可见");
    setMaintSession(null);setMerchantSession(null);loginSetup=null;loginErr="";
    closeModal();view="home";render();viewTop();
    toast("已退出平台维护");break}
   if(ml){log(testMode?"测试账号退出":"商户退出",ml.storeName+" 商户ID "+ml.merchantId);
    opLog(loginPersonName()||ml.account||"商户",testMode?"测试账号":"商户","退出","—",0,
     testMode?"测试账号退出测试店":"商户退出登录")}
   setMerchantSession(null);loginSetup=null;loginErr="";
   if(testMode){
    (async function(){try{await flushSaveDone()}catch(e){}
     try{sessionStorage.removeItem("dscj_test_mode")}catch(e){}
     location.reload()})();break}
   closeModal();view="home";render();viewTop();
   toast("已退出系统");break}
 case "apply-type":captureApplyDraft();applyType=el.getAttribute("data-t");render();break;
 case "apply-submit":{
   if(applySubmitting){toast("正在提交到云端…");break}
   captureApplyDraft();var ad=applyDraft;
   var aphone=String(ad.phone||"").replace(/\D/g,"");
   if(!/^1\d{10}$/.test(aphone)){toast("请填正确的 手机号");
    var apf=$("#ap-phone");if(apf)apf.focus();break}
   if(!String(ad.name||"").trim()){toast(applyType==="group"?"请填集团名称":"请填门店名称");break}
   if(!String(ad.city||"").trim()){toast("请填城市");break}
   var acnt=parseInt(ad.storeCount,10);
   if(!acnt||acnt<1){toast("请填门店数");break}
   if(!String(ad.contact||"").trim()){toast("请填联系人");break}
   var adup=applyRecords().filter(function(r){
    return (r.status==="pending"||r.status==="local")
    &&r.phone===aphone&&r.type===applyType&&r.name===ad.name.trim()})[0];
   if(adup&&adup.cloud){applyDoneId=adup.id;render();viewTop();
    toast("这条申请已经提交过了，正在待审核");break}
   var arec=adup||{id:uid("ap"),
    code:"SQ"+localToday().slice(5).replace("-","")+String(Math.floor(1000+Math.random()*9000)),
    type:applyType,phone:aphone,name:ad.name.trim(),city:ad.city.trim(),
    storeCount:acnt,mode:ad.mode||"中餐",contact:ad.contact.trim(),
    note:String(ad.note||"").trim(),status:"local",cloud:false,
    createdAt:localToday()+" "+nowT()};
   if(!adup)applyRecords().unshift(arec);
   else{arec.city=ad.city.trim();arec.storeCount=acnt;
    arec.mode=ad.mode||"中餐";arec.contact=ad.contact.trim();
    arec.note=String(ad.note||"").trim()}
   log("申请开通",applyTypeName(arec.type)+" "+arec.name+" "+arec.phone);
   flushSave();applySubmitting=true;toast("正在提交到云端…");
   cloudReq("/api/applications",{method:"POST",auth:false,body:{
    type:arec.type,phone:arec.phone,name:arec.name,city:arec.city,
    store_count:arec.storeCount,business_type:arec.mode,contact:arec.contact}})
   .then(function(d){applySubmitting=false;arec.cloud=true;
    if(d.id)arec.code=d.id;arec.status=d.status||"pending";
    applyDoneId=arec.id;applyDraft={};flushSave();render();viewTop();
    toast("已提交 · 待审核，申请编号 "+arec.code)})
   .catch(function(){applySubmitting=false;arec.cloud=false;arec.status="local";
    applyDoneId=arec.id;flushSave();render();viewTop();
    toast("云端连接失败，未提交到云端，已保存在本机")});
   break}
 case "apply-status":{
   var sph=String(($("#ap-status-phone")||{}).value||"").replace(/\D/g,"");
   cloudStatusPhone=sph;
   if(!/^1\d{10}$/.test(sph)){toast("请填正确的 手机号");break}
   cloudApplyMsg="正在查…";cloudApplyItems=null;render();
   cloudReq("/api/applications/status?phone="+encodeURIComponent(sph),{auth:false})
   .then(function(d){cloudApplyItems=d.items||[];
    cloudApplyMsg=cloudApplyItems.length?"":"云端没有这个手机号的申请";render()})
   .catch(function(){var local=applyRecords().filter(function(r){
     return r.phone===sph});
    cloudApplyItems=null;
    cloudApplyMsg=local.length
     ?"云端连接失败；本机有 "+local.length+" 条该手机号申请（见下方记录，未提交的点重新提交）"
     :"云端连接失败，本机也没有这个手机号的申请";
    render();toast(cloudApplyMsg)});
   break}
 case "cloud-login":{
   var cph=String(($("#cloud-login-phone")||{}).value||"").trim(),
    cpw=($("#cloud-login-pass")||{}).value||"";
   var _clCard=el.closest?el.closest(".card"):null,
    _clMsg=_clCard?_clCard.querySelector(".cloud-login-msg"):null;
   var _clSet=function(txt,color){if(_clMsg){_clMsg.textContent=txt;_clMsg.style.color=color||""}toast(txt)};
   if(!/^1\d{10}$/.test(cph)){_clSet("请填正确的手机号","#c0392b");break}
   if(!cpw){_clSet("请填密码","#c0392b");break}
   if(el.disabled)break;
   el.disabled=true;el.textContent="登录中…";
   _clSet("正在云端登录…","#8a6d2f");
   var _clDone=function(){el.disabled=false;el.textContent="云端登录"};
   var _clTry=function(){
    var req=cloudReq("/api/login",{method:"POST",auth:false,
     body:{phone:cph,password:cpw,device_id:cloudDeviceId()}});
    var timer=new Promise(function(_,rej){
     setTimeout(function(){rej(new Error("timeout"))},30000)});
    return Promise.race([req,timer])};
   _clTry().catch(function(err){
    if(err&&err.message==="bad_credentials")throw err;
    _clSet("网络慢，正在自动重试一次…","#8a6d2f");
    return _clTry()})
   .then(function(d){_clDone();
    try{localStorage.setItem("dscj_cloud_token",d.token||"");
     localStorage.setItem("dscj_cloud_account",JSON.stringify(d.account||{}))}catch(e){}
    if(d.server_time&&typeof licClockSyncServer==="function")licClockSyncServer(d.server_time*1000);
    cloudAudit("登录",cph+" 云端登录");
    if(typeof cloudLicCheck==="function")setTimeout(function(){cloudLicCheck(null,false)},300);
    log("云端账号登录",cph);render();
    toast("云端登录成功 · "+cloudRoleName(d.account&&d.account.role))})
   .catch(function(err){_clDone();
    _clSet(err&&err.message==="bad_credentials"?"手机号或密码不对"
     :err&&err.message==="timeout"?"云端连接超时（已自动重试一次），网络太慢，请稍后再试"
     :"云端连接失败，请检查网络","#c0392b")});
   break}
 case "cloud-logout":{
   cloudReq("/api/logout",{method:"POST"})
   .then(function(){
    try{localStorage.removeItem("dscj_cloud_token");
     localStorage.removeItem("dscj_cloud_account")}catch(e){}
    cloudAuditItems=null;render();toast("已退出云端账号")})
   .catch(function(){
    try{localStorage.removeItem("dscj_cloud_token");
     localStorage.removeItem("dscj_cloud_account")}catch(e){}
    cloudAuditItems=null;render();toast("云端连接失败，本机已退出云端账号")});
   break}
 case "cloud-audit-load":{
   if(!cloudToken()){cloudAuditMsg="先云端登录";render();toast("先云端登录");break}
   cloudAuditMsg="正在拉云端日志…";render();
   var ca=cloudAccount();
   cloudReq("/api/audit"+(ca&&ca.store_id
    ?"?store_id="+encodeURIComponent(ca.store_id):""))
   .then(function(d){cloudAuditItems=d.items||[];
    cloudAuditMsg="云端日志 "+cloudAuditItems.length+" 条";render()})
   .catch(function(err){cloudAuditItems=null;
    cloudAuditMsg=err&&err.message==="forbidden"?"无权查看云端日志"
     :"云端连接失败，拉不到云端日志";render();toast(cloudAuditMsg)});
   break}
 case "apply-retry":{var rr=applyRecords().filter(function(r){
    return r.id===id})[0];
   if(!rr||applySubmitting)break;applySubmitting=true;
   toast("正在重新提交到云端…");
   cloudReq("/api/applications",{method:"POST",auth:false,body:{
    type:rr.type,phone:rr.phone,name:rr.name,city:rr.city,
    store_count:rr.storeCount,business_type:rr.mode,contact:rr.contact}})
   .then(function(d){applySubmitting=false;rr.cloud=true;
    rr.status=d.status||"pending";if(d.id)rr.code=d.id;
    applyDoneId=rr.id;flushSave();render();viewTop();
    toast("已提交 · 待审核，申请编号 "+rr.code)})
   .catch(function(){applySubmitting=false;rr.cloud=false;rr.status="local";
    flushSave();render();
    toast("云端连接失败，仍未提交，检查网络后再点重新提交")});
   break}
 case "apply-again":applyDoneId="";render();viewTop();break;
 case "apply-del":{S.applications=applyRecords().filter(function(r){return r.id!==id});
   if(applyDoneId===id)applyDoneId="";flushSave();render();toast("申请记录已删掉");break}
 case "group-tab":{var _gv=el.getAttribute("data-v")||"overview";
   if(_gv.indexOf("rep:")===0){grpTab="report";repSubByCat.group=_gv.slice(4)}
   else grpTab=_gv;render();viewTop();break}
 case "group-login":{
   var gp=$("#grp-login-phone").value.trim(),gw=$("#grp-login-pass").value;
   var gg=S.groups.filter(function(x){return x.phone===gp})[0];
   if(!gg){toast("没找到这个集团账号，核对手机号");break}
   if(typeof secLoginLocked==="function"&&secLoginLocked(gp)){
    toast("账号已锁定，请 "+Math.ceil((secLoginLocked(gp).lockUntil-Date.now())/60000)+" 分钟后再试");break}
   if(gg.status!=="active"){toast("集团账号已停用，联系服务商恢复");break}
   if(!gg.pass){
    if(gw.length<6){toast("首次登录请自设密码，至少 6 位");break}
    gg.pass=passHash(gw);log("集团账号设密码",gg.name)}
   else if(!passVerify(gw,gg.pass)){if(typeof secLoginFail==="function")secLoginFail(gp);else toast("集团账号密码不对");break}
   else if(pwNeedsUpgrade(gg.pass))gg.pass=passHash(gw); /* 旧哈希登录自动升级 */
   if(typeof secLoginOk==="function")secLoginOk(gp);
   S.account={role:"group",groupId:gg.id};
   var own0=groupStores(gg);
   if(own0.length&&!own0.some(function(x){return x.id===S.currentStoreId}))
    S.currentStoreId=own0[0].id;
   log("集团账号登录",gg.name);
   opLog(gg.name,"集团账号","登录","—",0,"集团账号登录，旗下 "+own0.length+" 家门店");
   render();
   toast("已登录集团「"+gg.name+"」，旗下 "+own0.length+" 家门店");break}
 case "group-profile-save":{
   var g1=currentGroup();if(!g1){toast("先登录集团账号");break}
   var npw=$("#grp-pass-edit").value;
   if(npw&&npw.length<6){toast("新密码至少 6 位");break}
   g1.contact=$("#grp-contact-edit").value.trim();
   if(npw)g1.pass=passHash(npw)
   log("集团资料",g1.name);render();toast("集团资料已保存");break}
 case "group-store-add":{
   var g2=currentGroup();if(!g2){toast("先登录集团账号");break}
   var nsn=$("#grp-new-store").value.trim();if(!nsn){toast("填新门店名称");break}
   var _nsp0=$("#grp-new-phone").value.trim();
   if(groupStores(g2).some(function(x){return x.storeName===nsn})){toast("已有同名门店");break}
   if(_nsp0&&!/^1\d{10}$/.test(_nsp0)){toast("门店手机号填 11 位");break}
   if(_nsp0&&S.storeAccounts.some(function(x){return x.phone===_nsp0})){toast("这个手机号已有门店账号");break}
   var nsid=uid("st");
   var nsPhone=$("#grp-new-phone").value.trim(),nsMid=nextMerchantId();
   S.storeAccounts.push({id:nsid,storeName:nsn,type:"集团门店",groupId:g2.id,
    phone:nsPhone,merchantId:nsMid,account:nsPhone,passHash:"",
    status:"active",disabledModules:[],
    disableAt:"",expire:"",licRequired:true,cloudLicRequired:true,openedAt:today()});
   if(g2.syncStores)Object.keys(g2.syncStores).forEach(function(k){
    if(Array.isArray(g2.syncStores[k])&&g2.syncStores[k].indexOf(nsid)<0)
     g2.syncStores[k].push(nsid)});
   log("集团添加门店",g2.name+" · "+nsn);save();render();
   toast("已添加旗下门店："+nsn+"，商户ID "+nsMid+"，账号 "+(nsPhone||"待填")
    +"，首次登录自设密码，云端登录后绑定云授权");break}
 case "group-store-enter":{
   var g3=currentGroup();if(!g3){toast("先登录集团账号");break}
   var es=groupStores(g3).filter(function(x){return x.id===id})[0];
   if(!es){toast("这不是本集团旗下门店");break}
   S.currentStoreId=es.id;view="home";render();viewTop();
   toast("已切换到旗下门店："+es.storeName);break}
 case "group-store-toggle":{
   var g4=currentGroup();if(!g4){toast("先登录集团账号");break}
   var ts=groupStores(g4).filter(function(x){return x.id===id})[0];
   if(!ts){toast("这不是本集团旗下门店");break}
   if(ts.status==="active"){closeStoreAcct(ts);
    if(S.currentStoreId===ts.id){var _alt=groupStores(g4).filter(function(x){return x.id!==ts.id&&x.status==="active"})[0];
     if(_alt)S.currentStoreId=_alt.id}}
   else openStoreAcct(ts);
   render();toast(ts.storeName+(ts.status==="active"?" 已启用":" 已停用"));break}
 case "group-store-del":{
   var g5=currentGroup();if(!g5){toast("先登录集团账号");break}
   var ds2=groupStores(g5).filter(function(x){return x.id===id})[0];
   if(!ds2){toast("这不是本集团旗下门店");break}
   ds2.groupId="";ds2.type="单店";
   if(g5.syncStores)Object.keys(g5.syncStores).forEach(function(k){
    if(Array.isArray(g5.syncStores[k]))
     g5.syncStores[k]=g5.syncStores[k].filter(function(x){return x!==id})});
   ["promo","coupon","mpromo","recipe"].forEach(function(kind){
    grpItemList(kind).forEach(function(it){
     if(Array.isArray(it.storeIds))
      it.storeIds=it.storeIds.filter(function(x){return x!==id})})});
   log("门店移出集团",g5.name+" · "+ds2.storeName);render();
   toast(ds2.storeName+" 已移出集团");break}
 case "group-sync-save":{
   var g6=currentGroup();if(!g6){toast("先登录集团账号");break}
   if(!g6.sync)g6.sync={};if(!g6.syncStores)g6.syncStores={};
   GRP_SYNC_DEFS.forEach(function(o){
    var tg=document.querySelector('[data-grp-sync-toggle="'+o[0]+'"]');
    if(tg)g6.sync[o[0]]=tg.checked;
    var boxes=document.querySelectorAll('[data-grp-sync-store="'+o[0]+'"]');
    if(boxes.length)g6.syncStores[o[0]]=[].filter.call(boxes,function(b){return b.checked})
     .map(function(b){return b.value})});
   var gsum=GRP_SYNC_DEFS.map(function(o){
    return o[1].split("（")[0]+" "+(g6.sync[o[0]]?grpSyncSel(grpCtx(),o[0]).length+"家":"关")}).join("、");
   log("集团统一设置",g6.name+" "+gsum);
   save();render();toast("集团统一设置已保存（云同步未接通）："+gsum);break}
 case "cloud-backup-up":{
   if(!cloudToken()){toast("先云端登录再云备份");break}
   toast("正在云备份…");
   cloudReq("/api/backup",{relay:true,method:"POST",body:{name:"手动云备份",device_id:cloudDeviceId(),
    payload:JSON.stringify(backupPayload("cloud"))}})
   .then(function(d){toast("云备份完成（"+Math.round((d.size||0)/1024)+"KB，不含会员）")})
   .catch(function(e){toast("云备份失败："+String(e&&e.message||e))});
   break}
 case "cloud-backup-restore":{
   if(!cloudToken()){toast("先云端登录再云恢复");break}
   if(!confirm("用云端最新备份恢复？当前数据会被覆盖。\n注意：备份不含会员，会员恢复0人，本机会员原样保留；新电脑会员为空需另行导入。"))break;
   toast("正在拉取云备份…");
   cloudReq("/api/backup",{relay:true}).then(function(d){
    var list=d.backups||[];if(!list.length)throw new Error("云端还没有备份");
    return cloudReq("/api/backup/"+list[0].id,{relay:true})})
   .then(function(d){var parsed=JSON.parse(d.payload);
    if(backupChecksumState(parsed)==="missing"){
     if(!confirm("这份云备份是旧版导出的，没有完整性校验和，无法确认没被改过。仍要恢复？")){
      toast("已取消云恢复");return}
     parsed._noChecksumConfirmed=true}
    if(applyImportedBackup(parsed)){
     flushSaveDone().then(function(_ok){render();
      toast(_ok?"云恢复完成":"云恢复数据未保存成功，按顶部横幅处理后再营业")})}
    else toast(window._lastImportError==="checksum"
     ?"云备份校验失败：文件被改过或已损坏，已拒绝恢复，本机数据没动"
     :"云备份格式不对，未恢复")})
   .catch(function(e){toast("云恢复失败："+String(e&&e.message||e))});
   break}
case "group-channel-save":{ensureMarketingCfg();
S.groupChannels.forEach(function(g,i){
g.on=$("#gc-on-"+i).checked;g.rate=parseFloat($("#gc-rate-"+i).value)||0});
log("团购平台设置",S.groupChannels.filter(function(g){return g.on}).map(function(g){return g.name}).join("/"));
render();toast("团购平台设置已保存");break}
 case "cloud-lic-check":cloudLicCheck(null,true);break;
 case "cloud-lic-unbind":cloudLicUnbindSelf(null);break;
 }
}
/* 巨型事件分发拆分第二轮：杂项运营模块动作（原 switch 内分支原样搬出） */
function handleMiscOpsAct(act,el,id,ctx,t,e){
 switch(act){
 case "bulk-open":bulkOpen(id);break;
 case "bulk-sel":bulkSel(id);break;
 case "bulk-do":bulkDo();break;
 case "clock-guard-ack":{clockGuardAckTz();render();
   toast("已确认使用当前时区，营业日按此时区算");break}
 case "save-conflict-retry":{
   if(flushSave())toast("保存成功");else toast("保存失败：还没保存上，按横幅其他办法处理");
   break}
 case "save-conflict-export":{
   var _cd=new Date();
   download(S.store.name+"-本窗口未保存备份-"+_cd.getFullYear()+String(_cd.getMonth()+1).padStart(2,"0")
    +String(_cd.getDate()).padStart(2,"0")+"-"+String(_cd.getHours()).padStart(2,"0")
    +String(_cd.getMinutes()).padStart(2,"0")+".json",
    JSON.stringify(backupPayload("conflict-window"),null,2),"application/json");
   toast("本窗口备份已导出（不含会员），保存冲突还没解决");break}
 case "save-conflict-reload":{
   if(!confirm("重新加载最新数据？本窗口还没保存的数据会丢，先导出本窗口备份更稳妥。"))break;
   location.reload();break}
 case "save-conflict-force":{
   if(!confirm("强制覆盖保存？另一窗口保存的新数据会被本窗口盖掉。"))break;
   _forceSaveOnce=true;
   if(flushSave())toast("已强制覆盖保存");else toast("保存失败：强制覆盖也没保存上");
   break}
 case "unlink":{if(t){var un=linkMembers(t).map(function(x){return x.name}).join("、");
   releaseLinks(t);log("解除联台",t.name+" / "+un);render();toast("已解除联台："+un)}break}
 case "paid-clear":{var pt=tableById(id);if(pt)resCompleteForTable(pt,null);if(pt){pt.paidAt="";pt.status="free";pt.order=[];pt.people=0;pt.deposit=0;pt.memberId="";pt.memberOwners=[];pt.openedAt="";pt.openedAtISO="";pt.prebillAt="";pt.prebillSig="";pt.buffetCare=[];pt.buffetSvc=[];pt.buffetPatrol=[];pt.buffetRating=""}
   if(pt&&selTableId===pt.id)selTableId="";
   closeModal();render();toast((pt?pt.name+" ":"")+"已清台，空闲");break}
 case "sent-add":sentViewTable="";render();viewTop();break;
 case "invoice-channel-test":toast(invoiceChannelReady()
   ?"通道配置齐全，待服务商联调后真开具":"通道未接通：填服务商、接口地址、AppKey、密钥后联调");break;
 case "credit-repay":creditRepayModal(id);break;
 case "credit-repay-do":{var _dueV=($("#cr-due")||{}).value;
  if(_dueV){var _db=(S.bills||[]).filter(function(x){return x.id===id})[0];
   if(_db&&_db.creditDue!==_dueV){_db.creditDue=_dueV;save()}}
  var _cr=repayCredit(id,
   parseFloat(($("#cr-amt")||{}).value),($("#cr-method")||{}).value,
   el.getAttribute("data-key")||"");
  if(!_cr.ok){toast(_cr.msg);break}
  closeModal();render();
  toast("挂账还款已落账 "+money(_cr.rec.amount)+"（"+_cr.rec.method+"）"
   +(_cr.settled?"，已结清，额度释放":"，还欠 "+money(_cr.owed)));break}
 case "tp-preview":tpPreviewUpdate();break;
 case "dayclose-settings-save":{
   ensureDayClose();
   S.settings.dayCloseShow=$("#dc-show").checked;
   S.settings.dayCloseMode=$("#dc-mode").value==="auto"?"auto":"manual";
   S.settings.dayCloseTime=$("#dc-time").value||"23:30";
   S.settings.bizDayCutoff=$("#dc-cutoff").value||"00:00";
   log("日结设置",(S.settings.dayCloseShow?"显示入口":"关闭显示")+" · "
    +(S.settings.dayCloseMode==="auto"?"自动日结 "+S.settings.dayCloseTime:"手动日结"));
   save();render();
   var _dcWarn=(S.settings.dayCloseMode==="auto"
     &&bizMinOf(S.settings.dayCloseTime)>=0
     &&bizMinOf(S.settings.dayCloseTime)<720)
    ?"；提醒：自动日结时间较早，只会锁已结束且有账的营业日，不锁当日和空日":"";
   toast("日结设置已保存："+(S.settings.dayCloseShow?"显示入口":"入口已关闭")+" · "
    +(S.settings.dayCloseMode==="auto"?"自动日结 "+S.settings.dayCloseTime:"手动日结")
    +_dcWarn);
   checkAutoDayClose();break}
case "self-delivery-save":{ensureDelivery();
var _gv=function(id){var e=$("#"+id);return e?e.value.trim():""};
var _gn=function(id){return Math.max(0,parseFloat(_gv(id))||0)};
S.delivery.self={on:$("#sd-on").checked,pickup:$("#sd-pickup").checked,
 preorder:$("#sd-preorder").checked,autoAccept:$("#sd-auto").checked,
 channel:_gv("sd-channel"),provider:_gv("sd-provider"),mode:_gv("sd-mode"),
 rangeType:_gv("sd-range-type"),area:_gv("sd-area"),
 feeType:_gv("sd-fee-type"),feeTier:_gv("sd-fee-tier"),
 notice:_gv("sd-notice"),seqPrefix:_gv("sd-seq-prefix")||"WM",
 rejectMin:_gn("sd-reject-min"),aheadMin:_gn("sd-ahead-min"),
 printMode:_gv("sd-print"),
 weekDays:$$(".sd-week").filter(function(c){return c.checked})
  .map(function(c){return c.value}),
 minAmt:_gn("sd-min"),fee:_gn("sd-fee"),freeAmt:_gn("sd-free"),
 packFee:_gn("sd-pack"),rangeKm:_gn("sd-range"),
 hours:_gv("sd-hours"),etaMin:_gn("sd-eta")};
save();render();revealId("dlSelf");toast("配送设置已保存");break}
 case "imp-refresh":impReadModalState();impModal();break;
 case "imp-confirm":impReadModalState();impApply();break;
 case "warehouse-add":{ensureStockCfg();
   var whn=$("#wh-new").value.trim();
   if(!whn){toast("填仓库名");break}
   if(S.warehouses.indexOf(whn)>=0){toast("已有这个仓库");break}
   S.warehouses.push(whn);save();render();
   toast("仓库已新增："+whn);break}
 case "warehouse-rename":{ensureStockCfg();
   var whOld=id;
   if(S.warehouses.indexOf(whOld)<0){toast("仓库不存在");break}
   var whNew=(prompt("仓库新名字",whOld)||"").trim();
   if(!whNew||whNew===whOld)break;
   if(S.warehouses.indexOf(whNew)>=0){toast("已有这个仓库");break}
   S.warehouses=S.warehouses.map(function(w){
    return w===whOld?whNew:w});
   S.inventory.forEach(function(i){
    if(i.warehouse===whOld)i.warehouse=whNew;
    (i.batches||[]).forEach(function(b){
     if(b.wh===whOld)b.wh=whNew})});
   (S.stockLedger||[]).concat(S.stockLedgerArchive||[])
    .forEach(function(x){if(x.wh===whOld)x.wh=whNew});
   (S.transfers||[]).forEach(function(t){
    if(t.from===whOld)t.from=whNew;
    if(t.to===whOld)t.to=whNew});
   (S.inboundDocs||[]).forEach(function(d){
    if(d.warehouse===whOld)d.warehouse=whNew});
   (S.purchaseOrders||[]).forEach(function(p){
    (p.acceptances||[]).forEach(function(a){
     if(a.wh===whOld)a.wh=whNew})});
   log("仓库改名",whOld+" → "+whNew);save();render();
   toast("仓库已改名："+whOld+" → "+whNew);break}
 case "warehouse-del":{ensureStockCfg();
   var whDel=id;
   if(S.warehouses.indexOf(whDel)<0){toast("仓库不存在");break}
   if(S.warehouses.length<=1){toast("至少保留一个仓库");break}
   var whUsed=S.inventory.filter(function(i){
    return invWhQty(i,whDel)>0});
   if(whUsed.length){
    toast(whDel+" 还有 "+whUsed.length+" 种原料库存（"
     +whUsed.slice(0,3).map(function(i){
       return i.name+" "+invWhQty(i,whDel)+i.unit}).join("、")
     +"），先调拨或出库清仓再删");break}
   if(!confirm("删除仓库「"+whDel+"」？空仓删除，历史流水保留原仓名。"))break;
   S.warehouses=S.warehouses.filter(function(w){return w!==whDel});
   var whFallback=S.warehouses[0];
   S.inventory.forEach(function(i){
    if(i.warehouse===whDel)i.warehouse=whFallback;
    (i.batches||[]).forEach(function(b){
     if(b.wh===whDel)b.wh=whFallback})});
   (S.inboundDocs||[]).forEach(function(d){
    if(d.status!=="已过账"&&d.warehouse===whDel)
     d.warehouse=whFallback});
   log("删除仓库",whDel);save();render();
   toast("仓库已删除："+whDel);break}
 case "risk-scan":{
  ensureReserveCfg();var found=[];
  S.custFiles.forEach(function(c){
   var lab=custRiskLabel(c)[0];
   if(lab==="黑名单")found.push(c.name+" 黑名单（信用"+c.credit+"，爽约"+c.noShow+"）");
   else if(lab==="关注")found.push(c.name+" 关注（信用"+c.credit+"，取消"+c.cancelCount+"）")});
  S.reservations.filter(function(r){return r.status==="待到店"}).forEach(function(r){
   var c=custByPhoneOrName(r.phone,r.name);
   if(c&&custRiskLabel(c)[0]==="黑名单"&&r.depositStatus!=="已收")
    found.push(r.name+" 黑名单待到店未收押金 "+r.date+" "+r.table);
   if(r.banquet&&r.banquet!=="散客"&&r.depositStatus!=="已收")
    found.push(r.name+" "+r.banquet+" 押金未收 "+r.date+" "+r.table);
   if(r.signUnit&&r.signStatus==="待结")
    found.push(r.signUnit+" 签单待结 "+money(r.estAmount))});
  S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),cust:"全店扫描",phone:"",
   type:"风控扫描",detail:found.length?found.join("；"):"无风险",
   action:found.length?"逐项处置：收押金/回访/对账":"继续保持"});
  render();toast(found.length?"风控扫描发现 "+found.length+" 项，已记入风控记录"
   :"风控扫描完成，无风险");break}
 case "sign-settle":{
  var sg=S.reservations.filter(function(x){return x.id===id})[0];if(!sg)break;
  sg.signStatus="已结清";log("签单结清",sg.signUnit+" "+sg.name);
  render();toast(sg.signUnit+" 签单已结清");break}
 case "idle-invite":{
  ensureReserveCfg();
  var slotName=el.getAttribute("data-v");
  var bookedN={};
  S.reservations.filter(function(r){return r.status==="待到店"&&r.date===resDate})
   .forEach(function(r){bookedN[r.name]=1});
  var targets=S.custFiles.filter(function(c){
   return (c.level==="高价值"||c.level==="重要")&&!bookedN[c.name]
    &&custRiskLabel(c)[0]!=="黑名单"}).slice(0,6);
  targets.forEach(function(c){
   smsEnqueue({time:today()+" "+nowT(),phone:c.phone||"未留电话",name:c.name,
    text:c.name+"您好，"+resDate+" "+slotName+" "+(S.store.name||"本店")
     +"包间还有空位，为您优先留座，订座报手机号即可，恭候光临。",
    kind:"闲钟邀约",status:"已加入发送队列"});
   S.reserveTasks.unshift({id:uid("rt"),title:"闲钟邀约"+c.name+"（"+resDate+" "+slotName+"）",
    type:"闲钟邀约",cust:c.name,due:resDate,owner:c.owner,priority:"高",done:false});
   c.lastFollow=today()});
  render();toast(targets.length?"已邀约 "+targets.length+" 位老客 · "+slotName+" 闲钟"
   :"暂无可邀约老客");break}
   case "join-fab":joinMemberModal();break;
 case "join-again":joinDone=null;render();break;
 case "join-submit":{var jp=$("#join-phone").value.trim(),jn=$("#join-name").value.trim();
   if(!/^1\d{10}$/.test(jp)){toast("填 手机号");break}
   var ex=S.members.filter(function(m){return m.phone===jp})[0];
   if(ex){joinDone={m:ex,existing:true};render();break}
   ensureMemberCfg();
   var sc0=memSchemeOn();
   var nm={id:uid("m"),name:jn||("顾客"+jp.slice(-4)),phone:jp,
    level:sc0&&sc0.level?sc0.level:memberLevelsSorted()[0].name,
    balance:0,totalSpent:0,points:0,
    cardNo:newCardNo(),cardStatus:"正常",
    birthday:($("#join-birthday")||{}).value||"",
    gender:($("#join-gender")||{}).value||"",
    note:(($("#join-note")||{}).value||"").trim(),
    cardFee:(memberLevelsSorted().filter(function(l){
     return l.name===(sc0&&sc0.level?sc0.level:memberLevelsSorted()[0].name)})[0]||{}).cardFee||0,
    source:"扫码办会员",joinedAt:today(),storeId:S.currentStoreId||"",
    coupon:null,coupons:[],tags:[],cards:[],cardType:"个人卡"};
   S.members.unshift(nm);
   if(nm.cardFee>0)memberLedger(nm,"开卡费",nm.cardFee,0,"扫码办会员");
   var scGift=memApplySchemeGift(nm,"扫码办会员");
   mpApplyOpenGift(nm);
   var openGift=S.promos&&S.promos.filter(function(p){
    return p.type==="开卡礼"&&promoActiveNow(p)})[0];
   if(openGift)mktIssueCoupon(openGift,nm,"开卡礼");
   log("扫码办会员",nm.name+" "+jp+" "+nm.cardNo);
   announce("reserve","新会员 "+nm.name+" 扫码办会员成功");
   joinDone={m:nm,existing:false};render();
   toast(scGift?"办会员成功，"+scGift.name+"赠送已自动到账":"办会员成功");break}
 case "asset-sell":{ensureMemberCfg();
   var asM=memberById(($("#as-member")||{}).value);
   if(!asM){toast("先选会员");break}
   if(asM.blacklist||asM.cardStatus==="注销"){toast("该会员黑名单/已注销，不能售卡");break}
   var asKind=($("#as-kind")||{}).value||"次卡";
   var asName=(($("#as-name")||{}).value||"").trim()||asKind;
   var asPrice=parseFloat(($("#as-price")||{}).value)||0;
   var asAmt=parseFloat(($("#as-amount")||{}).value)||0;
   var asDisc=parseFloat(($("#as-disc")||{}).value)||0;
   var asTh=parseFloat(($("#as-th")||{}).value)||0;
   var asUses=parseInt(($("#as-uses")||{}).value,10)||1;
   var asValid=parseInt(($("#as-valid")||{}).value,10)||0;
   var asPay=($("#as-pay")||{}).value||"微信";
   if((asKind==="礼品卡"||asKind==="储值卡")&&!(asAmt>0)){
    toast("填礼品卡/储值卡面额（要大于 0）");break}
   if(!(asPrice>0)){
    var _asSig=asM.id+"|"+asKind+"|"+asName+"|"+asAmt;
    if(window._asFreeSig!==_asSig||Date.now()-(window._asFreeAt||0)>8000){
     window._asFreeSig=_asSig;window._asFreeAt=Date.now();
     toast("售价 0 元是免费发卡，确认的话 8 秒内再点一次售卖发卡");break}
    window._asFreeSig=""}
   var asV=function(i){return (document.getElementById(i)||{}).value||""};
   var asN=function(i){return parseFloat(asV(i))||0};
   var asSellStart=asV("as-sellstart"),asSellEnd=asV("as-sellend");
   if(asSellStart&&localToday()<asSellStart){toast("还没到售卖开始日期");break}
   if(asSellEnd&&localToday()>asSellEnd){toast("已过售卖结束日期");break}
   var asStock=asN("as-stock");
   if(!S.assetStock)S.assetStock={};
   var asStockKey=asKind+"|"+asName;
   if(asStock>0){
    if(S.assetStock[asStockKey]==null)S.assetStock[asStockKey]=asStock;
    if(S.assetStock[asStockKey]<=0){toast("库存不足");break}
    S.assetStock[asStockKey]--}
   var asDish=dishById(asV("as-dish"));
   var asExtra={dishId:asV("as-dish"),dishName:asDish?asDish.name:"",
    cat:asV("as-cat"),channels:asV("as-channels"),
    storeScope:asV("as-store")||"全部",
    timeFrom:asV("as-tfrom"),timeTo:asV("as-tto"),weekdays:asV("as-wd").trim(),
    dailyLimit:asN("as-dailylimit"),transferable:asV("as-transfer")==="1",
    refundRule:asV("as-refund")||"proportional",stock:asStock,
    sellStart:asSellStart,sellEnd:asSellEnd,
    renewPrice:asN("as-renewprice"),remindDays:asN("as-reminddays"),
    color:asV("as-color")||"#a97c3f",
    cycle:asV("as-cycle"),cycleUses:asN("as-cycleuses")};
   if(asKind==="礼品卡"||asKind==="储值卡"){
    asM.balance=Math.round((asM.balance+asAmt)*100)/100;
    /* 赠送余额只计面额超出售价的部分，售价部分是本金 */
    asM.giftBalance=Math.round(((asM.giftBalance||0)
     +Math.max(0,asAmt-asPrice))*100)/100;
    memberLedger(asM,"礼品卡",asAmt,0,"售卖礼品卡 售价"+asPrice+" "+asPay)}
   else if(asKind==="券包"){
    for(var ai=0;ai<asUses;ai++)
     issueCouponTo(asM,{name:asName+" 满"+asTh+"减"+asAmt,
      amount:asAmt,threshold:asTh},"券包");
    memberLedger(asM,"券包",0,0,"售卖券包 "+asUses+"张 售价"+asPrice+" "+asPay)}
   else{
    asM.cards=asM.cards||[];
    asM.cards.push(Object.assign({id:uid("card"),kind:asKind,name:asName,
     amount:asAmt,threshold:asTh,discount:asDisc,
     usesLeft:asExtra.cycleUses>0?asExtra.cycleUses:asUses,
     totalUses:asUses,validDays:asValid,
     expireAt:asValid?addDaysStr(today(),asValid):"",status:"正常",
     price:asPrice,method:asPay,createdAt:today()},asExtra));
    memberLedger(asM,"权益卡",0,0,"售卖"+asKind+" "+asName+" 售价"+asPrice+" "+asPay)}
   log("会员资产售卖",asM.name+" "+asKind+" 售价"+asPrice);
   render();revealId("memberAssets");
   toast(asM.name+" 已办理"+asKind+"「"+asName+"」售价 "+money(asPrice));break}
 case "imp-tpl-save":impTplRead();save();render();toast("导入模板设置已保存");break;
 case "imp-tpl-up":case "imp-tpl-down":{var itt=impTplRead();
   var ii=itt.order.indexOf(id),jj=act==="imp-tpl-up"?ii-1:ii+1;
   if(ii>=0&&jj>=0&&jj<itt.order.length){
    var tmp=itt.order[ii];itt.order[ii]=itt.order[jj];itt.order[jj]=tmp}
   save();render();
   var ie=document.getElementById("memberImportExport");
   if(ie)ie.scrollIntoView({behavior:"smooth",block:"start"});break}
 case "cleanup-save":{
   var cu1=ensureCleanup();
   cu1.enabled=$("#cl-enabled").checked;
   cu1.keepDays=parseInt($("#cl-days").value,10)||30;
   save();render();
   toast(cu1.enabled?"自动清理已开，保留 "+cu1.keepDays+" 天":"自动清理已关");
   break}
 case "expiry-cfg-save":{
   var ec1=ensureExpiryCfg();
   ec1.remind30=$("#ec-remind30").checked;
   ec1.remind7=$("#ec-remind7").checked;
   ec1.remind1=$("#ec-remind1").checked;
   ec1.autoDisable=$("#ec-auto").checked;
   ec1.graceDays=parseInt($("#ec-grace").value,10)||0;
   var _ecs=currentStore();
   if(_ecs&&(_ecs.license||_ecs.licRequired))ec1.autoDisable=true;
   S.storeAccounts.forEach(function(x){x.remindLoggedFor=""});
   log("到期设置","提醒"+[ec1.remind30?"30天":"",ec1.remind7?"7天":"",
     ec1.remind1?"1天":""].filter(Boolean).join("/")
    +" 自动停用"+(ec1.autoDisable?"开":"关")+" 宽限"+ec1.graceDays+"天");
   save();render();
   toast(ec1.autoDisable
     ?"已保存：到期"+(ec1.graceDays?"宽限 "+ec1.graceDays+" 天后":"次日")+"自动停用"
     :"已保存：到期只提醒，不自动停用");
   break}
 case "cleanup-now":{
   var cu2=ensureCleanup();
   cu2.keepDays=parseInt(($("#cl-days")||{}).value,10)||cu2.keepDays||30;
   runCleanup(true);break}
 }
}
/* 巨型事件分发拆分第二轮：会员卡等级模块动作（原 switch 内分支原样搬出） */
function handleCardLevelAct(act,el,id,ctx,t,e){
 switch(act){
 case "level-save":{ensureMemberCfg();var names={},bad="";
   S.memberLevels.forEach(function(l){
    var nm=($("#lv-name-"+l.id)||{}).value;nm=(nm||"").trim();
    if(!nm)bad="等级名不能为空";else if(names[nm])bad="等级名重复："+nm;
    names[nm]=1});
   if(bad){toast(bad);break}
   S.memberLevels.forEach(function(l){
    var nm=$("#lv-name-"+l.id).value.trim();
    if(nm!==l.name){S.members.forEach(function(m){if(m.level===l.name)m.level=nm});
     S.memberPromos.forEach(function(p){if(p.level===l.name)p.level=nm});l.name=nm}
    l.threshold=Math.max(0,parseFloat($("#lv-th-"+l.id).value)||0);
    l.discount=Math.min(100,Math.max(10,Math.round((parseFloat($("#lv-disc-"+l.id).value)||10)*10)));
    l.pointsRate=Math.max(0,parseFloat($("#lv-rate-"+l.id).value)||0);
    l.cardFee=Math.max(0,parseFloat(($("#lv-cardfee-"+l.id)||{}).value)||0);
    l.perk=""});
   S.memberRules.autoUpgrade=$("#lv-auto").checked;
   S.memberRules.priceMode=$("#lv-price-mode").value;
   S.memberRules.pointsExchange=Math.max(1,parseInt($("#lv-pts-ex").value,10)||100);
   S.memberRules.pointsExchangeAmt=Math.max(0,parseFloat($("#lv-pts-amt").value)||0);
   if($("#lv-downgrade"))S.memberRules.downgradeMode=$("#lv-downgrade").value;
   if($("#lv-valid-days"))S.memberRules.levelValidDays=
    Math.max(0,parseInt($("#lv-valid-days").value,10)||0);
   if($("#lv-keep-days"))S.memberRules.keepDays=
    Math.max(0,parseInt($("#lv-keep-days").value,10)||0);
   log("会员等级设置",S.memberLevels.map(function(l){return l.name}).join("/"));
   render();toast("会员等级已保存");break}
 case "level-add":{ensureMemberCfg();var ln=$("#nl-name").value.trim();
   if(!ln){toast("填等级名");var _nln=$("#nl-name");if(_nln)_nln.focus();break}
   if(S.memberLevels.some(function(l){return l.name===ln})){toast("已有这个等级");break}
   S.memberLevels.push({id:uid("lv"),name:ln,
    threshold:Math.max(0,parseFloat($("#nl-th").value)||0),
    discount:Math.min(100,Math.max(10,Math.round((parseFloat($("#nl-disc").value)||10)*10))),
    pointsRate:Math.max(0,parseFloat($("#nl-rate").value)||1),
    cardFee:Math.max(0,parseFloat(($("#nl-cardfee")||{}).value)||0),
    perk:""});
   render();revealId("memberLevels");
   ["nl-name","nl-th","nl-disc","nl-rate","nl-cardfee"].forEach(function(i){
    var e=document.getElementById(i);if(e)e.value=""});
   toast("已新增等级 "+ln);break}
 case "level-del":{ensureMemberCfg();
   if(S.memberLevels.length<=1){toast("至少保留一个等级");break}
   var dl=S.memberLevels.filter(function(l){return l.id===id})[0];
   var dn=S.members.filter(function(m){return m.level===dl.name}).length;
   if(dn){toast(dl.name+"还有 "+dn+" 位会员");break}
   S.memberLevels=S.memberLevels.filter(function(l){return l.id!==id});
   render();toast("已删除等级 "+dl.name);break}
 case "level-apply-all":
   showModal("<h2>按累计消费重算全部会员等级？</h2>"
    +"<p>每位会员按累计消费落到对应等级，可能升级也可能降级。手动送的等级会被覆盖。</p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="level-apply-all-do">确认重算</button></div>');break;
 case "level-apply-all-do":{ensureMemberCfg();var changed=0;
   S.members.forEach(function(m){var lv=memberLevelsSorted(),best=lv[0];
    lv.forEach(function(l){if((m.totalSpent||0)>=l.threshold)best=l});
    if(best.name!==m.level){memberLedger(m,"等级重算",0,0,m.level+" → "+best.name);
     m.level=best.name;changed++}});
   closeModal();render();toast("等级重算完成，"+changed+" 位会员等级有变化");break}
 case "ba-pick-member":{var bap=memberById(id);if(!bap)break;
   baMemberId=id;
   var baq2=$("#ba-q");if(baq2)baq2.value="";
   var bal2=$("#ba-pick-list");if(bal2)bal2.innerHTML="";
   var bac=document.querySelector(".modal .ba-cur");
   if(bac)bac.innerHTML='<span>'+esc(bap.name)+' · 当前储值余额</span><b>'
    +money(bap.balance)+"</b><span>"+esc(bap.level)+" · "+esc(maskPhone(bap.phone))
    +" · 卡号 "+esc(bap.cardNo||"")+"</span>";
   $$(".modal .foot button[data-id]").forEach(function(b){
    b.setAttribute("data-id",id)});
   var bat=$("#ba-target");if(bat)bat.value=bap.balance;
   var barl=$("#ba-refund-ledger");
   if(barl)barl.innerHTML=baRefundOptionsHtml(bap);
   baRefresh();break}
 case "ba-mode":{baMode=el.getAttribute("data-v");
   var seg=el.parentNode;if(seg)Array.prototype.forEach.call(seg.children,function(b){
    b.classList.toggle("on",b===el)});
   $("#ba-delta-f").style.display=baMode==="delta"?"":"none";
   $("#ba-target-f").style.display=baMode==="target"?"":"none";
   baRefresh();break}
 case "ba-quick":{baMode="delta";
   var seg2=document.querySelector(".ba-seg");
   if(seg2)Array.prototype.forEach.call(seg2.children,function(b,i){
    b.classList.toggle("on",i===0)});
   $("#ba-delta-f").style.display="";$("#ba-target-f").style.display="none";
   $("#ba-amt").value=el.getAttribute("data-v");baRefresh();break}
 case "ba-zero":{baMode="target";
   var seg3=document.querySelector(".ba-seg");
   if(seg3)Array.prototype.forEach.call(seg3.children,function(b,i){
    b.classList.toggle("on",i===1)});
   $("#ba-delta-f").style.display="none";$("#ba-target-f").style.display="";
   $("#ba-target").value=0;baRefresh();break}
 case "ba-reason":$("#ba-note").value=el.getAttribute("data-v");break;
 case "birthday-coupon":{var mbc=memberById(id);if(!mbc)break;
   var _by=new Date().getFullYear();
   if((mbc.coupons||[]).some(function(c){return !c.used&&c.name==="生日券满100减20"
     &&String(c.issuedAt||"").slice(0,4)===String(_by)})){
    render();revealId("memberBirthday");
    toast(mbc.name+" 今年生日券已发过，不重复发");break}
   issueCouponTo(mbc,{name:"生日券满100减20",amount:20,threshold:100},"生日礼");
   render();revealId("memberBirthday");
   toast("已给 "+mbc.name+" 发生日券满100减20");break}
 case "birthday-search":{var _bd=($("#bday-date")||{}).value;
   if(!_bd){toast("先选生日日期");break}
   window._bdayDate=_bd;render();revealId("memberBirthday");
   toast(_bd+" 生日会员 "+birthdayMembersOn(_bd).length+" 人");break}
 case "birthday-today":{window._bdayDate=localToday();render();revealId("memberBirthday");break}
 case "birthday-export":{var _qd=birthdayQueryDate(),_bl=birthdayMembersOn(_qd);
   if(!_bl.length){toast(_qd+" 没有生日会员，不导出空表");break}
   csvDownload("生日会员-"+_qd+".csv",[["姓名","等级","手机号","卡号","生日","余额","积分"]]
    .concat(_bl.map(function(m){return[m.name,m.level,m.phone,m.cardNo||"",
     String(m.birthday||"").slice(-5),m.balance,m.points]})));
   toast("生日会员已导出 "+_bl.length+" 人");break}
 case "birthday-print":{var _qd2=birthdayQueryDate(),_bl2=birthdayMembersOn(_qd2);
   if(!_bl2.length){toast(_qd2+" 没有生日会员，不打印空单");break}
   enqueuePrint("生日会员","生日会员 "+_qd2+" 共"+_bl2.length+"人\n"
    +_bl2.map(function(m){return m.name+" "+m.level+" "+m.phone
     +" 生日"+String(m.birthday||"").slice(-5)}).join("\n"),
    "前台","",{ticketType:"report"});
   toast("生日会员已送打印 "+_bl2.length+" 人");break}
 case "birthday-coupon-all":{ensureMemberCfg();
   var bsoon=birthdayMembersOn(birthdayQueryDate());
   if(!bsoon.length){toast(birthdayQueryDate()+" 没有生日会员");break}
   var _by2=String(new Date().getFullYear()),_bNew=0,_bSkip=0;
   bsoon.forEach(function(m){
    if((m.coupons||[]).some(function(c){return !c.used&&c.name==="生日券满100减20"
      &&String(c.issuedAt||"").slice(0,4)===_by2})){_bSkip++;return}
    issueCouponTo(m,{name:"生日券满100减20",amount:20,threshold:100},"生日礼");_bNew++});
   render();revealId("memberBirthday");
   toast("生日券新发 "+_bNew+" 人"+(_bSkip?"，已发过跳过 "+_bSkip+" 人":""));break}
 case "birthday-sms-all":{ensureMemberCfg();
   var bsoon2=birthdayMembersOn(birthdayQueryDate());
   if(!bsoon2.length){toast(birthdayQueryDate()+" 没有生日会员");break}
   var bs=sendMemberSms(bsoon2,
    "{姓名} {店名} 生日券已到账，报手机号使用","生日祝福");
   render();revealId("memberBirthday");
   toast(bs?"生日短信已进入发送队列 "+bs+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");break}
 case "invite-create":{
  ensureReserveCfg();
  var ivCust=$("#iv-cust").value.trim();if(!ivCust){toast("填受邀客人");break}
  lastInvite={cust:ivCust,event:$("#iv-event").value,date:$("#iv-date").value||resDate,
   time:$("#iv-time").value||"18:30",table:$("#iv-table").value,
   by:$("#iv-by").value.trim()||"店长"};
  S.inviteLogs.unshift({id:uid("iv"),cust:ivCust,event:lastInvite.event,
   date:lastInvite.date,time:lastInvite.time,table:lastInvite.table,
   template:lastInvite.event,status:"已生成",by:lastInvite.by});
  render();toast(ivCust+" "+lastInvite.event+"邀请函已生成");break}
 case "invite-copy":{
  var ivTx=$("#iv-text");if(!ivTx)break;
  ivTx.select();
  if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(ivTx.value).then(function(){toast("邀请函文字已复制，可粘贴发微信")},
    function(){toast("已选中邀请函文字，长按复制")});
  else toast("已选中邀请函文字，长按复制");
  break}
 case "invite-download":{
  if(!lastInvite)break;var ivt2=inviteTextOf(lastInvite);
  download(lastInvite.cust+"-"+lastInvite.event+"邀请函.txt",
   ivt2.title+"\n\n"+ivt2.body,"text/plain;charset=utf-8");
  toast("邀请函已下载");break}
 case "invite-sms":{
  if(!lastInvite)break;
  var ivc=custByPhoneOrName("",lastInvite.cust);
  smsEnqueue({time:today()+" "+nowT(),
   phone:ivc?ivc.phone:"未留电话",name:lastInvite.cust,
   text:lastInvite.cust+"您好，诚邀您参加 "+lastInvite.date+" "+lastInvite.time
    +" "+lastInvite.event+"（"+lastInvite.table+"），邀请函已生成，恭候光临。",
   kind:"邀请函",status:"已加入发送队列"});
  var lastLog=S.inviteLogs[0];if(lastLog)lastLog.status="已发送";
  render();toast("邀请函短信已加入队列");break}
 case "points-rule-toggle":
   window._ptsRuleOpen=!window._ptsRuleOpen;render();
   revealId("memberPacks");break;
 case "points-rule-save":{ensureMemberCfg();
   S.memberRules.pointsValidDays=parseInt(($("#mr-points-days")||{}).value,10)||0;
   S.memberRules.pointsWarnDays=parseInt(($("#mr-points-warn")||{}).value,10)||0;
   S.memberRules.ptsExMin=Math.max(0,parseInt(($("#mr-pts-min")||{}).value,10)||0);
   S.memberRules.ptsExDailyTimes=Math.max(0,parseInt(($("#mr-pts-dtimes")||{}).value,10)||0);
   S.memberRules.ptsExDailyPoints=Math.max(0,parseInt(($("#mr-pts-dpoints")||{}).value,10)||0);
   S.memberRules.ptsDishPerYuan=Math.max(1,parseInt(($("#mr-pts-dishrate")||{}).value,10)||10);
   S.memberRules.ptsExBalance=!!($("#mr-pts-balance")||{}).checked;
   S.memberRules.ptsExCoupon=!!($("#mr-pts-coupon")||{}).checked;
   S.memberRules.ptsExDish=!!($("#mr-pts-dish")||{}).checked;
   S.memberRules.ptsExGift=!!($("#mr-pts-gift")||{}).checked;
   (S.pointsGifts||[]).forEach(function(g){
    var gv=function(k){return ($("#pg-"+k+"-"+g.id)||{}).value};
    g.on=!!($("#pg-on-"+g.id)||{}).checked;
    g.name=(gv("name")||g.name).trim()||g.name;
    g.points=Math.max(1,parseInt(gv("points"),10)||g.points||1);
    g.cash=Math.max(0,parseFloat(gv("cash"))||0);
    g.stock=Math.max(0,parseInt(gv("stock"),10)||0);
    g.perLimit=Math.max(0,parseInt(gv("limit"),10)||0)});
   render();flushSave();toast("积分规则已保存");break}
 case "points-gift-add":{ensureMemberCfg();
   S.pointsGifts.push({id:uid("pg"),name:"新礼品",points:200,cash:0,stock:10,perLimit:1,on:true});
   render();revealId("memberPacks");toast("礼品已新建，填好点保存积分规则");break}
 case "points-gift-del":{ensureMemberCfg();
   S.pointsGifts=S.pointsGifts.filter(function(g){return g.id!==id});
   render();revealId("memberPacks");toast("礼品已删除");break}
 case "points-expire-clean":{ensureMemberCfg();
   memPointsExpireCheck(true);revealId("memberPacks");break}
 case "card-use":{ensureMemberCfg();
   var cuM=memberById(id),cuC=cuM&&(cuM.cards||[]).filter(function(c){
    return c.id===el.getAttribute("data-card")})[0];
   if(cuM&&cuC){
     /* 人工核销与正常结账同一套完整检查: 冻结/注销/已退款/过期/次数/门店/限用 */
     if(!memCardUsable(cuC)){
      toast(cuC.status==="冻结"?"这张卡已冻结，不能核销"
       :cuC.status==="注销"?"这张卡已注销，不能核销"
       :cuC.status==="已退款"?"这张卡已退款，不能核销"
       :(cuC.expireAt&&localToday()>cuC.expireAt)?"这张卡已过期，不能核销"
       :"这张卡次数已用完");render();break}
     if(cuC.storeScope&&cuC.storeScope!=="全部"
        &&cuC.storeScope!==S.currentStoreId){
      toast("这张卡仅限指定门店使用，本店不能核销");render();break}
     if(cuC.dailyLimit>0&&cuC.dailyUsed
      &&cuC.dailyUsed.date===localToday()&&cuC.dailyUsed.n>=cuC.dailyLimit){
      toast("今日已达限用次数");render();break}
     if(cardRecordUse(cuC)){
      memberLedger(cuM,"权益卡核销",0,0,(cuC.kind||"")+" "+cuC.name+" 核销 剩余"+cuC.usesLeft);
      toast(cuM.name+" 已核销一次，剩余 "+cuC.usesLeft+" 次")}
     else toast("这张卡次数已用完")}
   render();break}
 case "card-toggle":{ensureMemberCfg();
   var ctM=memberById(id),ctC=ctM&&(ctM.cards||[]).filter(function(c){
    return c.id===el.getAttribute("data-card")})[0];
   if(ctC)ctC.status=ctC.status==="冻结"?"正常":"冻结";
   render();toast("卡状态已更新");break}
 case "card-del":{ensureMemberCfg();
   var cdM=memberById(id);
   if(cdM)cdM.cards=(cdM.cards||[]).filter(function(c){
    return c.id!==el.getAttribute("data-card")});
   render();toast("卡已退卡删除");break}
 case "card-transfer":{ensureMemberCfg();
   var tfM=memberById(id),tfC=tfM&&(tfM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(!tfC)break;
   if(!tfC.transferable){toast("这张卡不可转赠");break}
   showModal("<h2>转赠 "+esc(tfC.name)+"</h2>"
    +'<label class="f"><span>转给会员</span><select id="card-tf-member">'
    +S.members.filter(function(m){return m.id!==tfM.id}).map(function(m){
      return '<option value="'+m.id+'">'+esc(m.name)+" "+esc(maskPhone(m.phone||""))
       +"</option>"}).join("")+"</select></label>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="card-transfer-do" data-id="'+tfM.id
    +'" data-card="'+tfC.id+'">确认转赠</button></div>');break}
 case "card-transfer-do":{ensureMemberCfg();
   var tdM=memberById(id),tdTo=memberById(($("#card-tf-member")||{}).value);
   var tdC=tdM&&(tdM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(tdM&&tdTo&&tdC&&tdC.transferable){
    tdM.cards=tdM.cards.filter(function(c){return c.id!==tdC.id});
    tdTo.cards=tdTo.cards||[];tdTo.cards.push(tdC);
    memberLedger(tdM,"权益卡转赠",0,0,tdC.name+" 转给 "+tdTo.name);
    memberLedger(tdTo,"权益卡转入",0,0,tdC.name+" 来自 "+tdM.name);
    closeModal();render();flushSave();
    toast("已转赠给 "+tdTo.name)}break}
 case "card-refund":{ensureMemberCfg();
   var rfM=memberById(id),rfC=rfM&&(rfM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(!rfM||!rfC)break;
   if(rfC.status==="已退款"){toast("这张卡已退款，不能重复退款");break}
   if(rfC.status==="注销"){toast("这张卡已注销，不能退款");break}
   if(rfC.refundRule==="none"){toast("这张卡不可退款");break}
   var rfAmt=0;
   if(rfC.refundRule==="full"){
    if((rfC.usesLeft||0)<(rfC.totalUses||rfC.usesLeft||0)){
     toast("已使用过，不能全额退");break}
    rfAmt=rfC.price||0}
   else rfAmt=(rfC.totalUses>0)
    ?Math.round((rfC.price||0)*(rfC.usesLeft||0)/rfC.totalUses*100)/100
    :(rfC.price||0);
   if(!(rfAmt>0)){toast("这张卡剩余可退金额为0，不能退款");break}
   rfC.status="已退款";rfC.usesLeft=0;
   rfM.balance=Math.round((rfM.balance+rfAmt)*100)/100;
   memberLedger(rfM,"权益卡退款",rfAmt,0,rfC.name+" 退到余额");
   render();flushSave();toast("已退款 "+rfAmt+" 到余额");break}
 case "card-renew":{ensureMemberCfg();
   var rnM=memberById(id),rnC=rnM&&(rnM.cards||[]).filter(function(c){
     return c.id===el.getAttribute("data-card")})[0];
   if(!rnM||!rnC)break;
   var rnPrice=rnC.renewPrice>0?rnC.renewPrice:(rnC.price||0);
   rnC.expireAt=addDaysStr(rnC.expireAt&&rnC.expireAt>today()
     ?rnC.expireAt:today(),rnC.validDays||180);
   rnC.usesLeft=(rnC.usesLeft||0)+(rnC.totalUses||0);
   if(rnC.status==="已退款")rnC.status="正常";
   memberLedger(rnM,"权益卡续卡",0,0,rnC.name+" 续卡价 "+rnPrice
    +" 有效期至 "+rnC.expireAt);
   render();flushSave();
   toast("续卡成功，有效期至 "+rnC.expireAt);break}
 case "level-downgrade-check":{ensureMemberCfg();
   var lvChanged=0;
   S.members.forEach(function(m){
    var before=m.level;applyAutoLevel(m);
    if(m.level!==before)lvChanged++});
   render();revealId("memberLevels");
   var _lvWhy="（降级方式："+({keep:"保级",expire:"到期降级"}[S.memberRules.downgradeMode]||"按累计消费")
    +"，自动升级"+(S.memberRules.autoUpgrade===false?"关":"开")+"）";
   toast(lvChanged?("升降级检查完成，"+lvChanged+" 位会员等级变动")
    :"升降级检查完成，等级无变动"+_lvWhy);break}
 }
}
/* 巨型事件分发拆分第二轮：充值宴会模块动作（原 switch 内分支原样搬出） */
function handleRcMemAct(act,el,id,ctx,t,e){
 switch(act){
 case "mem-pick":case "mem-clear":{
   var mctx=ctx,mid=act==="mem-pick"?id:"";
   if(mid&&memberById(mid)&&memberById(mid).phone)memQ[mctx]=memberById(mid).phone;
   if(mctx==="open"){pendingMemberId=mid;
    var ob=$("#memBar-open");if(ob)ob.innerHTML=memBarInner("open",mid)}
   else if(mctx==="co"){if(co){co.memberId=mid;co.noMemberPrice=false;co._memberLockConflict=false;
     if(typeof coClaimMemberLock==="function")coClaimMemberLock()}
    var cb=$("#memBar-co");if(cb)cb.innerHTML=memBarInner("co",mid);
    ensureMemberCfg();
    var discEl=$("#co-disc");
    if(discEl)discEl.value=mid&&memberById(mid)&&S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(mid)).discount:100;
    var cw2=$("#co-coupon-wrap");if(cw2)cw2.innerHTML=coCouponHtml();
    var ps2=$("#co-promo");
    if(ps2){var keepPromo=ps2.value;
     ps2.innerHTML=coPromoOptions(orderTotal(coItems()));
     ps2.value=keepPromo}
    coRecalc()}
   else if(mctx==="waiter"){
    waiterName=($("#w-name")||{}).value||waiterName;
    waiterTable=($("#w-table")||{}).value||waiterTable;
    waiterMemberId=mid;render()}
   else if(t){t.memberId=mid;t.noMemberPrice=false;render()}
   if(mid&&memberById(mid))toast("已选会员："+memInfo(memberById(mid)));
   break}
 case "mem-box-coupons":{var _cm=memberById(id);if(!_cm)break;
   if(ctx==="co"&&document.getElementById("co-payable")){
    var _cd=document.getElementById("memBoxDetail-co");
    if(_cd){var _open=_cd.style.display!=="none"&&_cd.getAttribute("data-k")==="coupons";
     _cd.style.display=_open?"none":"";_cd.setAttribute("data-k","coupons");
     if(!_open)_cd.innerHTML=memberCouponsHtml(_cm)
      +'<div class="muted">下方勾选要用的券，结账自动抵扣。</div>'}
    break}
   showModal("<h2>优惠券</h2>"+memberCouponsHtml(_cm)
    +'<p class="muted">结账时自动抵扣可用券。</p>'
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>');
   break}
 case "mem-box-points":{var _pm=memberById(id);if(!_pm)break;
   var _cc=ensureCheckoutCfg();
   if(ctx==="co"&&document.getElementById("co-payable")){
    var _pd=document.getElementById("memBoxDetail-co");
    if(_pd){var _popen=_pd.style.display!=="none"&&_pd.getAttribute("data-k")==="points";
     _pd.style.display=_popen?"none":"";_pd.setAttribute("data-k","points");
     if(!_popen)_pd.innerHTML='<div style="font-size:17px"><b>'+esc(_pm.name)
      +'</b> · 积分 <b>'+(_pm.points||0)+'</b> 分</div><div class="muted">'
      +(_cc.pointsPerYuan||100)+' 积分抵 1 元'
      +(_cc.allowPoints?"，在上方积分抵扣里填分":"，积分抵扣未开启")+'。</div>'}
    var _pi=document.getElementById("co-points");
    if(_pi){_pi.focus();_pi.select()}
    break}
   showModal("<h2>积分</h2>"
    +'<p style="font-size:19px"><b>'+esc(_pm.name)+'</b> · 积分 <b>'+(_pm.points||0)+'</b> 分</p>'
    +'<p class="muted">'+(_cc.pointsPerYuan||100)+' 积分抵 1 元'
    +(_cc.allowPoints?"，结账时填积分抵扣":"，积分抵扣未开启")+'。</p>'
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>');
   break}
 case "mem-box-price":{
   if(ctx==="co"&&typeof co!=="undefined"&&co){
    co.noMemberPrice=!co.noMemberPrice;
    var _ct=co.tableId?tableById(co.tableId):null;
    if(_ct){_ct.noMemberPrice=co.noMemberPrice;save()}
    var _cb3=document.getElementById("memBar-co");
    if(_cb3)_cb3.innerHTML=memBarInner("co",co.memberId);
    coRecalc();
    toast(co.noMemberPrice?"本单已取消会员价，按原价结账":"本单已恢复会员价");
    break}
   var _pt=(typeof curTable!=="undefined"&&curTable)?tableById(curTable):t;
   if(!_pt)break;
   _pt.noMemberPrice=!_pt.noMemberPrice;save();render();
   toast(_pt.noMemberPrice?"本桌已取消会员价，按原价结账":"本桌已恢复会员价");
   break}
 case "mem-scroll":{var mt=el.getAttribute("data-t");
    if(mt&&mt.indexOf("stk")===0){stockTab=stockTabOf(mt);
     if(view!=="stock")view="stock";render();viewTop();break}
    var se=document.getElementById(mt);
    if(se&&se._foldCat){
     var catBtn=document.querySelector('[data-fold-cat="'+se._foldCat+'"]');
     if(catBtn&&!catBtn.classList.contains("on"))catBtn.click()}
    if(se){se.style.display="";
     /* 只展开目标卡,其余折叠,避免滚几万像素像没反应 */
     $$("#view .card.fold-card").forEach(function(c){
      if(c!==se&&!c.contains(se)){c.classList.add("fold-closed");
       var b2=c.querySelector(".fold-body");if(b2)b2.style.display="none"}});
     se.classList.remove("fold-closed");
     var sb=se.querySelector(".fold-body");if(sb)sb.style.display="";
     se.scrollIntoView({block:"start"});
     se.style.outline="3px solid var(--primary)";
     setTimeout(function(){se.style.outline=""},1400)}break}
 case "mem-detail-tx":memDetailTx=el.getAttribute("data-v");showMemberDetail(id);break;
 case "rc-inline-close":{window._rcInlineMemberId=null;render();break}
 case "rc-mode":{rcMode=el.getAttribute("data-v");rcRefresh();
   if(rcMode==="custom")$("#rc-amt").focus();break}
 case "rc-tier":{$("#rc-amt").value=el.getAttribute("data-v");
   rcMode="fixed";rcAuto();rcRefresh();break}
 case "rc-promos-open":{ensureMemberCfg();
   var rcp=S.memberPromos.filter(function(x){return x.type==="充值赠送"});
   showModal("<h2>储值活动</h2>"
    +(rcp.length?rcp.map(function(x){
      return '<div class="row" style="padding:12px 0;border-bottom:1px solid rgba(201,168,106,.3)">'
       +'<span class="grow"><b>'+esc(x.name)+'</b><br><span class="muted">充 '
       +x.amt+' 送 '+x.gift+' · 适用'+esc(x.level||"全部会员")+'</span></span>'
       +mktSwitchHtml(x.on,"mp-toggle",x.id)+"</div>"}).join("")
     :'<p class="muted">暂无储值活动，在下面新建</p>')
    +'<h3 style="color:#e3c98f">新建储值活动</h3><div class="cols">'
    +'<label class="f"><span>活动名</span><input id="rcp-name" placeholder="如 充500送50"></label>'
    +'<label class="f"><span>充值额（元）</span><input id="rcp-amt" type="number" min="0" value="500"></label>'
    +'<label class="f"><span>赠送额（元）</span><input id="rcp-gift" type="number" min="0" value="50"></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rc-promo-add">新建并启用</button></div>',
    true,"mem-pick-modal");break}
 case "rc-promo-add":{ensureMemberCfg();
   var rpa=parseFloat($("#rcp-amt").value)||0,
    rpg=parseFloat($("#rcp-gift").value)||0,
    rpn=$("#rcp-name").value.trim()||("充"+rpa+"送"+rpg);
   if(rpa<=0){toast("填充值额");break}
   S.memberPromos.unshift({id:uid("mp"),name:rpn,type:"充值赠送",
    level:"全部会员",start:"",end:"",amt:rpa,gift:rpg,on:true,used:0});
   save();toast("储值活动已新建并启用："+rpn);
   var rpb2=document.createElement("button");
   rpb2.setAttribute("data-act","rc-promos-open");
   rpb2.style.display="none";document.body.appendChild(rpb2);
   rpb2.click();rpb2.remove();break}
 case "rc-ledger-open":{ensureMemberCfg();
   var rclRows=function(q,from,to){
    return allMemberLedger().filter(function(x){
     return ["储值","储值赠送","储值消费","储值调整"].indexOf(x.type)>=0
      &&(!q||x.name.indexOf(q)>=0||String(x.phone||"").indexOf(q)>=0)
      &&(!from||String(x.time).slice(0,10)>=from)
      &&(!to||String(x.time).slice(0,10)<=to)})};
   var rclHtml=function(){
    var q=($("#rcl-q")||{}).value||"",
     from=($("#rcl-from")||{}).value||"",to=($("#rcl-to")||{}).value||"";
    var rows=rclRows(q.trim(),from,to);
    return rows.length?'<table><tr><th>时间</th><th>会员</th><th>类型</th><th>金额</th><th>余额</th></tr>'
     +rows.slice(0,200).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td><b>"+esc(x.name)+"</b> "
        +esc(maskPhone(x.phone||""))+"</td><td>"+esc(x.type)+'</td><td class="money">'
        +(x.amount>0?"+":"")+money(x.amount)+'</td><td class="money">'
        +money(x.balanceAfter)+"</td></tr>"}).join("")+"</table>"
     :'<p class="muted">暂无储值流水</p>'};
   showModal("<h2>储值流水</h2>"
    +'<div class="cols"><label class="f"><span>搜会员</span>'
    +'<input id="rcl-q" placeholder="姓名 / 手机号"></label>'
    +'<label class="f"><span>开始日期</span><input id="rcl-from" type="date"></label>'
    +'<label class="f"><span>结束日期</span><input id="rcl-to" type="date"></label></div>'
    +'<div id="rcl-list" style="max-height:52vh;overflow:auto;margin-top:12px">'
    +rclHtml()+"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" id="rcl-export">导出流水</button></div>',
    true,"mem-pick-modal");
   ["#rcl-q","#rcl-from","#rcl-to"].forEach(function(sel){
    var inp=$(sel);if(inp)inp.addEventListener("input",function(){
     $("#rcl-list").innerHTML=rclHtml()})});
   var rclEx=$("#rcl-export");
   if(rclEx)rclEx.addEventListener("click",function(){
    var rows=rclRows(($("#rcl-q").value||"").trim(),
     $("#rcl-from").value,$("#rcl-to").value);
    csvDownload("储值流水.csv",[["时间","会员","手机号","类型","金额","余额"]]
     .concat(rows.map(function(x){return[x.time,x.name,x.phone||"",
      x.type,x.amount,x.balanceAfter]})))});
   break}
 case "rc-balance-open":{ensureMemberCfg();
   var rcbHtml=function(q){
    q=(q||"").trim().toLowerCase();
    if(!q)return"";
    var list=S.members.filter(function(m){return !q
     ||m.name.toLowerCase().indexOf(q)>=0
     ||String(m.phone).indexOf(q)>=0
     ||(m.cardNo||"").toLowerCase().indexOf(q)>=0});
    return list.length?'<table><tr><th>会员</th><th>等级</th><th>储值余额</th><th>赠送余额</th><th>积分</th><th>操作</th></tr>'
     +list.map(function(m){
       return "<tr><td><b>"+esc(m.name)+"</b><br>"+esc(maskPhone(m.phone))
        +" · 卡号 "+esc(m.cardNo||"—")+"</td><td>"+esc(m.level)
        +'</td><td class="money">'+money(m.balance-(m.giftBalance||0))
        +'</td><td class="money">'+money(m.giftBalance||0)
        +"</td><td>"+(m.points||0)+'</td><td><button class="mini" '
        +'data-act="member-recharge" data-id="'+m.id+'">储值充值</button></td></tr>'
      }).join("")+"</table>"
     :'<p class="muted">暂无会员</p>'};
   showModal("<h2>余额明细</h2>"
    +'<input id="rcb-q" placeholder="搜会员：姓名 / 手机号 / 卡号" '
    +'style="width:100%;padding:14px 18px;font-size:17px;border-radius:12px;'
    +'border:2px solid #b98a45;background:#fff;color:#111;box-sizing:border-box">'
    +'<div id="rcb-list" style="max-height:56vh;overflow:auto;margin-top:12px">'
    +rcbHtml("")+"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',
    true,"mem-pick-modal");
   var rcbQ=$("#rcb-q");
   if(rcbQ)rcbQ.addEventListener("input",function(){
    $("#rcb-list").innerHTML=rcbHtml(rcbQ.value)});
   break}
 case "rc-pick-member":{var rcp=memberById(id);if(!rcp)break;
   rcMemberId=id;
   var rcq=$("#rc-member-q");if(rcq)rcq.value="";
   var rcl=$("#rc-member-list");if(rcl)rcl.innerHTML="";
   var rcc=document.querySelector(".modal .ba-cur");
   if(rcc)rcc.innerHTML='<span>'+esc(rcp.name)+'</span><span>储值余额</span><b>'
    +money(rcp.balance-(rcp.giftBalance||0))+"</b><span>赠送余额 "
    +money(rcp.giftBalance||0)+" · 积分 "+rcp.points+" · "+esc(rcp.level)
    +" · 卡号 "+esc(rcp.cardNo)+"</span>";
   $$(".modal .foot button[data-id]").forEach(function(b){
    b.setAttribute("data-id",id)});
   rcAuto();rcRefresh();break}
 case "banquet-add":{
   var bqName=($("#bq-name")||{}).value.trim();
   if(!bqName){toast("填客户姓名");break}
   var bqDup=resClash(($("#bq-date")||{}).value||localToday(),
     ($("#bq-time")||{}).value||"18:00",
     ($("#bq-table")||{}).value.trim()||"宴会厅",
     ($("#bq-type")||{}).value||"宴会");
   if(bqDup){toast("防撞单："+bqDup.name+" 已订 "+bqDup.date+" "
     +bqDup.time+" "+bqDup.table+"（占用"+resDurationMin(bqDup)
     +"分钟），时段重叠，请换时间或桌台");break}
   S.reservations.push({id:uid("rv"),name:bqName,
    phone:($("#bq-phone")||{}).value.trim(),
    date:($("#bq-date")||{}).value||localToday(),
    time:($("#bq-time")||{}).value||"18:00",
    banquet:($("#bq-type")||{}).value||"宴会",
    table:($("#bq-table")||{}).value.trim()||"宴会厅",
    people:parseInt(($("#bq-people")||{}).value,10)||10,
    deposit:parseFloat(($("#bq-deposit")||{}).value)||0,
    depositStatus:(parseFloat(($("#bq-deposit")||{}).value)||0)>0?"已收":"未收",
    durationMin:resDurationMin({banquet:($("#bq-type")||{}).value||"宴会",source:"宴会预订"}),
    sales:loginPersonName()||"小王",status:"待到店",source:"宴会预订"});
   var bqNew=S.reservations[S.reservations.length-1];
   bqNew.depositMethod=($("#bq-deposit-method")||{}).value||"现金";
   bqNew.depositTradeNo=(($("#bq-deposit-trade")||{}).value||"").trim();
   if(bqNew.deposit>0&&bqNew.depositStatus==="已收")
    depositLedgerAdd("收押金",bqNew.deposit,bqNew.depositMethod,
     bqNew.depositTradeNo,"已收",
     {resId:bqNew.id,name:bqName,table:bqNew.table},"宴会押金");
   if(Object.keys(bqDraft().items).length){bqApplyTo(bqNew);bqDraft().id=bqNew.id}
   log("宴会预订",bqName);save();render();
   toast(bqMenuOf(bqNew)?("宴会预订已保存，菜单每桌 "+money(bqNew.banquetMenu.perTable)
     +" × "+bqNew.banquetMenu.tables+"桌 = "+money(bqNew.banquetMenu.total))
     :"宴会预订已保存");break}
 case "banquet-cat":{bqCaptureForm();var bc=bqDraft(),bv=el.getAttribute("data-v");
   bc.cat=(bc.cat===bv?"":bv);render();break}
 case "banquet-dish":{bqCaptureForm();var bd=bqDraft(),bid=el.getAttribute("data-id");
   bd.items[bid]=(bd.items[bid]||0)+1;render();break}
 case "banquet-qty":{bqCaptureForm();var bq=bqDraft(),qid=el.getAttribute("data-id");
   bq.items[qid]=(bq.items[qid]||0)+parseInt(el.getAttribute("data-v"),10);
   if(bq.items[qid]<=0){delete bq.items[qid];delete bq.timing[qid]}render();break}
 case "banquet-draft-clear":{window._bq=null;render();break}
 case "banquet-order":{var br=S.reservations.filter(function(r){
     return r.id===el.getAttribute("data-id")})[0];
   if(!br){toast("没找到这场宴会");break}
   var nd=bqDraft();nd.id=br.id;
   var bm=bqMenuOf(br);
   if(bm){nd.tables=bm.tables;nd.serve=bm.serve;nd.call={mode:bm.call.mode,mins:bm.call.mins,clock:bm.call.clock};
     nd.items={};nd.timing={};
     bm.items.forEach(function(it){nd.items[it.id]=it.qty;
       if(it.timing)nd.timing[it.id]={mode:it.timing.mode,mins:it.timing.mins,clock:it.timing.clock}})}
   window._resSel="resBanquetBook";window._resGroupOpen="宴会管理";render();
   toast("给 "+br.name+" 点菜，选好点保存菜单");break}
 case "banquet-menu-apply":{var bd2=bqDraft();
   var br2=S.reservations.filter(function(r){return r.id===bd2.id})[0];
   if(!br2){toast("先点已有宴会的点菜/改菜单");break}
   if(!Object.keys(bd2.items).length){toast("先点菜");break}
   var saved=bqApplyTo(br2);save();render();
   toast("菜单已保存：每桌 "+money(saved.perTable)+" × "+saved.tables+"桌 = "+money(saved.total));break}
 case "banquet-call-all":{var br3=S.reservations.filter(function(r){
     return r.id===el.getAttribute("data-id")})[0];
   var bm3=br3&&bqMenuOf(br3);
   if(!bm3){toast("先定菜单再起叫");break}
   if(bm3.calledAt){toast("已起叫 "+bm3.calledAt+"，不用重复点");break}
   bm3.calledAt=today()+" "+nowT();bm3.calledTables=bm3.tables;
   log("宴会一键起叫",br3.name+" "+bm3.tables+"桌 "+bm3.calledAt);
   save();render();toast(bm3.tables+"桌已全部起叫 "+bm3.calledAt);break}
 case "banquet-follow-add":{
   var bqfT=($("#bqf-title")||{}).value.trim();
   if(!bqfT){toast("填跟进事项");break}
   if(!Array.isArray(S.reserveTasks))S.reserveTasks=[];
   S.reserveTasks.unshift({id:uid("rt"),title:bqfT,
    owner:($("#bqf-owner")||{}).value.trim()||loginPersonName()||"小王",
    due:($("#bqf-due")||{}).value||localToday(),done:false});
   save();render();toast("宴会跟进已新建");break}
 }
}
