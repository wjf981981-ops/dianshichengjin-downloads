function __fsg106724(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "prod-del":{__m=1;var __fso106954=__fsc106953(__fsL106698);if(__fso106954){if(__fso106954.__r||__fso106954.__c)return __fso106954;if(__fso106954.__b)return {__m:1}}return __fsf106769(__fsL106698)}}if(__m===2)return __fsf106769(__fsL106698);if(__m)return {__m:1};return __fsg106725(__fsL106698);}
function __fsc106955(__fsL106698){
{
  __fsL106698.itemId=($("#pr-item").value);__fsL106698.item=(spItem(__fsL106698.itemId));
  __fsL106698.qty=(parseFloat($("#pr-qty").value)||0);
  if(__fsL106698.qty<=0){toast("请填计划量");return {__b:1};}
  __fsL106698.stores2=($$('input[name="pr-store"]:checked').map(function(x){return x.value}));
  if(!__fsL106698.stores2.length){toast("请至少选择一家配送门店");return {__b:1};}
  __fsL106698.recipe=(spRecipeFor(__fsL106698.itemId));
  if(!__fsL106698.recipe.length){toast(__fsL106698.item.name+" 还没有配方，请先在货品档案维护配方再生产");return {__b:1};}
  /* T345 用料保留3位小数，0.07/包产1包扣0.07不舍入到0.1 */
  __fsL106698.uses=(__fsL106698.recipe.map(function(u){
   return {itemId:u.itemId,qty:Math.round(u.qty*__fsL106698.qty*1000)/1000}}));
  __fsL106698.prExist=(__fsL106698.v?__fsL106698.sp.production.filter(function(x){
   return x.id===__fsL106698.v})[0]:null);
  if(__fsL106698.v&&!__fsL106698.prExist){toast("生产计划不存在");return {__b:1};}
  if(__fsL106698.prExist){
   if(["计划中","生产中"].indexOf(__fsL106698.prExist.status)<0){
    toast("生产计划已"+__fsL106698.prExist.status+"，不能修改");return {__b:1};}
   __fsL106698.prExist.date=$("#pr-date").value;__fsL106698.prExist.product=__fsL106698.item.name;
   __fsL106698.prExist.itemId=__fsL106698.itemId;__fsL106698.prExist.qty=__fsL106698.qty;__fsL106698.prExist.unit=__fsL106698.item.unit;
   __fsL106698.prExist.stores=__fsL106698.stores2;__fsL106698.prExist.uses=__fsL106698.uses;
   save();closeModal();spTab="kitchen";render();
   toast("生产计划已修改："+__fsL106698.item.name+" "+__fsL106698.qty+__fsL106698.item.unit);return {__b:1};}
  __fsL106698.sp.production.unshift({id:uid("pr"),date:$("#pr-date").value,
   product:__fsL106698.item.name,itemId:__fsL106698.itemId,qty:__fsL106698.qty,unit:__fsL106698.item.unit,
   status:"计划中",stores:__fsL106698.stores2,uses:__fsL106698.uses});
  save();closeModal();spTab="kitchen";render();toast("生产计划已保存");return {__b:1};}
}
function __fsg106725(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "prod-save":{__m=1;var __fso106956=__fsc106955(__fsL106698);if(__fso106956){if(__fso106956.__b)break;if(__fso106956.__r||__fso106956.__c)return __fso106956}}case "prod-start":{__m=2}case "prod-done":{__m=2}}if(__m===2)return __fsf106770(__fsL106698);if(__m)return {__m:1};return __fsg106726(__fsL106698);}
function __fsc106957(__fsL106698){
__fsL106698.pr.status="生产中";
toast("开始生产 "+__fsL106698.pr.product)
}
function __fsc106959(__fsL106698){
if(!__fsL106698.pr.stores||!__fsL106698.pr.stores.length){
    toast("未选择配送门店，不能完成入库，先点修改选门店");
    save();render();return {__b:1};}
if(!__fsL106698.pr.uses||!__fsL106698.pr.uses.length){
    toast(__fsL106698.pr.product+" 没有配方，不能完成生产，请先维护配方");save();render();return {__b:1};}
__fsL106698.shorts=(spProdShortages(__fsL106698.pr));
if(__fsL106698.shorts.length){
    toast("原料不足，不能完成入库："+__fsL106698.shorts.map(function(s){
     return s.name+" 需 "+s.need+s.unit+"，中央仓只有 "+s.have+s.unit}).join("；"))}
   else{
    __fsL106698.consumedOk=(true);
    (__fsL106698.pr.uses||[]).forEach(function(u){
     var gotU=spConsume(u.itemId,spCentralWh(spItem(u.itemId)),u.qty);
     if(gotU+1e-9<u.qty)__fsL106698.consumedOk=false});
    if(!__fsL106698.consumedOk){toast("原料扣减不足，未生成成品，请核对中央仓库存")}
    else{
     spAddBatch(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)),__fsL106698.pr.qty,"","中央厨房生产",
      {prodDate:__fsL106698.pr.date||localToday()});
     __fsL106698.pr.status="已完成";toast(__fsL106698.pr.product+" 已完成入库，原料已扣减")}}
}
function __fsc106961(__fsL106698){
__fsL106698.noWh=((__fsL106698.pr.stores||[]).filter(function(st){return !spStoreWh(st)}));
if(!__fsL106698.pr.stores||!__fsL106698.pr.stores.length){toast("未选择配送门店，不能配送")}
   else if(__fsL106698.noWh.length){toast(__fsL106698.noWh.join("、")+" 没有门店仓，请先新建门店仓再配送")}
   else if(spStock(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)))+1e-9<__fsL106698.pr.qty){
    toast("中央仓成品不足，不能配送：需 "+__fsL106698.pr.qty+__fsL106698.pr.unit
     +"，只有 "+spStock(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)))+__fsL106698.pr.unit)}
   else{
    __fsL106698.allocs=(spAllocQty(__fsL106698.pr.qty,__fsL106698.pr.stores.length));__fsL106698.sent=(0);__fsL106698._dAllocs=([]);
    __fsL106698.pr.stores.forEach(function(st,idx){
     var _ba=[];
     var got=spConsume(__fsL106698.pr.itemId,spCentralWh(spItem(__fsL106698.pr.itemId)),__fsL106698.allocs[idx],_ba);
     __fsL106698._dAllocs.push({store:st,qty:__fsL106698.allocs[idx],got:got,batchAlloc:_ba});
     if(got>0){spAddAllocBatches(__fsL106698.pr.itemId,spStoreWh(st),_ba,
      "中央厨房配送",got);__fsL106698.sent+=got}});
    __fsL106698.sent=Math.round(__fsL106698.sent*100)/100;
    __fsL106698.pr.status="已配送";__fsL106698.pr.deliveredQty=__fsL106698.sent;
    __fsL106698.pr.deliverAllocs=__fsL106698._dAllocs;
    toast("已配送各店共 "+__fsL106698.sent+__fsL106698.pr.unit)}
}
function __fsc106963(__fsL106698){
if(__fsL106698.act==="prod-done"){var __fso106960=__fsc106959(__fsL106698);if(__fso106960&&(__fso106960.__r||__fso106960.__b||__fso106960.__c))return __fso106960;}else{var __fso106962=__fsc106961(__fsL106698);if(__fso106962&&(__fso106962.__r||__fso106962.__b||__fso106962.__c))return __fso106962;}
}
function __fsc106965(__fsL106698){
__fsL106698.pr=(__fsL106698.sp.production.filter(function(x){return x.id===__fsL106698.v})[0]);
if(!__fsL106698.pr)return {__b:1};
__fsL106698.prExpect=({"prod-start":"计划中","prod-done":"生产中",
   "prod-deliver":"已完成"}[__fsL106698.act]);
if(!__fsL106698.spGuard(__fsL106698.pr,__fsL106698.prExpect,"生产操作"))return {__b:1};
if(__fsL106698.act==="prod-start"){var __fso106958=__fsc106957(__fsL106698);if(__fso106958&&(__fso106958.__r||__fso106958.__b||__fso106958.__c))return __fso106958;}else{var __fso106964=__fsc106963(__fsL106698);if(__fso106964&&(__fso106964.__r||__fso106964.__b||__fso106964.__c))return __fso106964;}
save();
render();
return {__b:1};
}
function __fsg106726(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "prod-deliver":{__m=1;var __fso106966=__fsc106965(__fsL106698);if(__fso106966){if(__fso106966.__r||__fso106966.__c)return __fso106966;if(__fso106966.__b)return {__m:1}}return __fsf106771(__fsL106698)}}if(__m===2)return __fsf106771(__fsL106698);if(__m)return {__m:1};return __fsg106727(__fsL106698);}
function __fsc106967(__fsL106698){
spModalTransfer();
return {__b:1};
}
function __fsg106727(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "transfer-new":{__m=1;var __fso106968=__fsc106967(__fsL106698);if(__fso106968){if(__fso106968.__r||__fso106968.__c)return __fso106968;if(__fso106968.__b)return {__m:1}}return __fsf106772(__fsL106698)}}if(__m===2)return __fsf106772(__fsL106698);if(__m)return {__m:1};return __fsg106728(__fsL106698);}
function __fsc106969(__fsL106698){
{
  __fsL106698.rows3=(spReadRows());
  if(!__fsL106698.rows3.length){toast("至少填一种货品和数量");return {__b:1};}
  if($("#tr-from").value===$("#tr-to").value){toast("调出和调入不能是同一个仓");return {__b:1};}
  __fsL106698.sp.transfers.unshift({id:uid("tr"),
   no:"DB"+localToday().replace(/-/g,"")+String(__fsL106698.sp.seq.tr++).padStart(2,"0"),
   fromWh:$("#tr-from").value,toWh:$("#tr-to").value,
   items:__fsL106698.rows3,status:"待确认",t:localToday()+" "+nowT()});
  save();closeModal();spTab="transfer";render();toast("调拨单已提交");return {__b:1};}
}
function __fsg106728(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "transfer-save":{__m=1;var __fso106970=__fsc106969(__fsL106698);if(__fso106970){if(__fso106970.__r||__fso106970.__c)return __fso106970;if(__fso106970.__b)return {__m:1}}return __fsf106773(__fsL106698)}}if(__m===2)return __fsf106773(__fsL106698);if(__m)return {__m:1};return __fsg106729(__fsL106698);}
function __fsc106971(__fsL106698){
{__fsL106698.trc=(__fsL106698.sp.transfers.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.trc){toast("调拨单不存在");return {__b:1};}
  /* T360 待确认直接取消(未动库存); 已调出撤销=调出量退回原仓; 已签收禁撤销 */
  if(__fsL106698.trc.status==="待确认"){__fsL106698.trc.status="已取消";save();render();
   toast("调拨单 "+__fsL106698.trc.no+" 已取消");return {__b:1};}
  if(__fsL106698.trc.status==="已调出"){
   __fsL106698._tb=([]);
   (__fsL106698.trc.items||[]).forEach(function(x){
    if(x.got>0){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,__fsL106698.trc.fromWh,x.batchAlloc,
       "撤销调拨退回 "+__fsL106698.trc.no,x.got);
     else spAddBatch(x.itemId,__fsL106698.trc.fromWh,x.got,"","撤销调拨退回 "+__fsL106698.trc.no);
     __fsL106698._tb.push(spItem(x.itemId).name+" "+x.got+spItem(x.itemId).unit)}});
   __fsL106698.trc.status="已取消";save();render();
   toast("调拨已撤销"+(__fsL106698._tb.length?"，已退回 "+__fsL106698._tb.join("、"):""));return {__b:1};}
  toast("调拨单状态是「"+__fsL106698.trc.status+"」，不能撤销");return {__b:1};}
}
function __fsg106729(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "tr-cancel":{__m=1;var __fso106972=__fsc106971(__fsL106698);if(__fso106972){if(__fso106972.__b)break;if(__fso106972.__r||__fso106972.__c)return __fso106972}}case "tr-out":{__m=2}}if(__m===2)return __fsf106774(__fsL106698);if(__m)return {__m:1};return __fsg106730(__fsL106698);}
function __fsc106973(__fsL106698){
{
  __fsL106698.tr=(__fsL106698.sp.transfers.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.tr)return {__b:1};
  if(!__fsL106698.spGuard(__fsL106698.tr,__fsL106698.act==="tr-out"?"待确认":"已调出","调拨操作"))return {__b:1};
  if(__fsL106698.act==="tr-out"){
   __fsL106698.short2=([]);
   __fsL106698.tr.items.forEach(function(x){
    x.batchAlloc=[];
    var got=spConsume(x.itemId,__fsL106698.tr.fromWh,x.qty,x.batchAlloc);
    x.got=got;if(got<x.qty)__fsL106698.short2.push(spItem(x.itemId).name+" 只够 "+got)});
   __fsL106698.tr.status="已调出";save();render();
   toast(__fsL106698.short2.length?"已调出，缺货："+__fsL106698.short2.join("；"):"已调出，等待签收")}
  else{
   __fsL106698.tr.items.forEach(function(x){
    if(x.got>0){
     if(Array.isArray(x.batchAlloc)&&x.batchAlloc.length)
      spAddAllocBatches(x.itemId,__fsL106698.tr.toWh,x.batchAlloc,"调拨 "+__fsL106698.tr.no,x.got);
     else spAddBatch(x.itemId,__fsL106698.tr.toWh,x.got,"","调拨 "+__fsL106698.tr.no)}});
   __fsL106698.tr.status="已签收";save();render();toast("调拨签收入库完成")}
  return {__b:1};}
}
function __fsg106730(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "tr-in":{__m=1;var __fso106974=__fsc106973(__fsL106698);if(__fso106974){if(__fso106974.__r||__fso106974.__c)return __fso106974;if(__fso106974.__b)return {__m:1}}return __fsf106775(__fsL106698)}}if(__m===2)return __fsf106775(__fsL106698);if(__m)return {__m:1};return __fsg106731(__fsL106698);}
function __fsc106975(__fsL106698){
spModalItem();
return {__b:1};
}
function __fsg106731(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "item-new":{__m=1;var __fso106976=__fsc106975(__fsL106698);if(__fso106976){if(__fso106976.__r||__fso106976.__c)return __fso106976;if(__fso106976.__b)return {__m:1}}return __fsf106776(__fsL106698)}}if(__m===2)return __fsf106776(__fsL106698);if(__m)return {__m:1};return __fsg106732(__fsL106698);}
function __fsc106977(__fsL106698){
__fsL106698.nm=(($("#it-name").value||"").trim());
if(!__fsL106698.nm){toast("请填货品名称");return {__b:1};}
__fsL106698.recipeText=((($("#it-recipe")||{}).value||"").trim());__fsL106698.recipeArr=([]);__fsL106698.recipeBad=("");
if(__fsL106698.recipeText)__fsL106698.recipeText.split(/[,，;；]/).forEach(function(part){
   if(!part.trim())return;
   var kv=part.split(/[:：]/),rn=(kv[0]||"").trim(),rq=parseFloat(kv[1])||0;
   var ri=__fsL106698.sp.items.filter(function(x){return x.name===rn||x.id===rn})[0];
   if(!ri||rq<=0)__fsL106698.recipeBad="配方「"+part.trim()+"」不对，格式如 干辣椒:1.5";
   else __fsL106698.recipeArr.push({itemId:ri.id,qty:rq})});
if(__fsL106698.recipeBad){toast(__fsL106698.recipeBad);return {__b:1};}
}
function __fsc106978(__fsL106698){
if($("#it-semi").value==="1"&&!__fsL106698.recipeArr.length){
   toast("半成品必须填配方（每单位用量），如 干辣椒:1.5,菜籽油:0.3");return {__b:1};}
__fsL106698.sp.items.push({id:uid("i"),name:__fsL106698.nm,spec:$("#it-spec").value,recipe:__fsL106698.recipeArr,
   unit:$("#it-unit").value||"件",cat:$("#it-cat").value,
   cold:$("#it-cold").value,shelfDays:parseInt($("#it-shelf").value,10)||30,
   warn:parseFloat($("#it-warn").value)||0,
   prices:[{supplierId:$("#it-supplier").value,
    price:parseFloat($("#it-price").value)||0}],
   semi:$("#it-semi").value==="1"});
save();
closeModal();
render();
toast("货品已保存");
return {__b:1};
}
function __fsg106732(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "item-save":{__m=1;var __fso106979=__fsc106977(__fsL106698);if(!__fso106979)__fso106979=__fsc106978(__fsL106698);if(__fso106979){if(__fso106979.__r||__fso106979.__c)return __fso106979;if(__fso106979.__b)return {__m:1}}return __fsf106777(__fsL106698)}}if(__m===2)return __fsf106777(__fsL106698);if(__m)return {__m:1};return __fsg106733(__fsL106698);}
function __fsc106980(__fsL106698){
spModalWh();
return {__b:1};
}
function __fsg106733(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "wh-new":{__m=1;var __fso106981=__fsc106980(__fsL106698);if(__fso106981){if(__fso106981.__r||__fso106981.__c)return __fso106981;if(__fso106981.__b)return {__m:1}}return __fsf106778(__fsL106698)}}if(__m===2)return __fsf106778(__fsL106698);if(__m)return {__m:1};return __fsg106734(__fsL106698);}
function __fsc106982(__fsL106698){
{
  __fsL106698.wn=(($("#wh-name").value||"").trim());
  if(!__fsL106698.wn){toast("请填仓库名称");return {__b:1};}
  __fsL106698.centralUse=(($("#wh-central")||{}).value||"");
  if(__fsL106698.centralUse)__fsL106698.sp.warehouses.forEach(function(w){
   if(w.centralUse===__fsL106698.centralUse)w.centralUse=""});
  __fsL106698.sp.warehouses.push({id:uid("wh"),name:__fsL106698.wn,kind:$("#wh-kind").value,
   store:$("#wh-store").value,centralUse:__fsL106698.centralUse});
  save();closeModal();render();toast("仓库已建好");return {__b:1};}
}
function __fsg106734(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "wh-save":{__m=1;var __fso106983=__fsc106982(__fsL106698);if(__fso106983){if(__fso106983.__r||__fso106983.__c)return __fso106983;if(__fso106983.__b)return {__m:1}}return __fsf106779(__fsL106698)}}if(__m===2)return __fsf106779(__fsL106698);if(__m)return {__m:1};return __fsg106735(__fsL106698);}
function __fsc106984(__fsL106698){
{
  __fsL106698.bb=(__fsL106698.sp.batches.filter(function(b){return b.id===__fsL106698.v})[0]);
  if(!__fsL106698.bb){toast("批次不存在");return {__b:1};}
  __fsL106698.bi=(spItem(__fsL106698.bb.itemId));__fsL106698.operator=("");
  try{__fsL106698.operator=loginPersonName()||currentRoleName()}catch(e){}
  showModal("<h2>批次报损 · "+esc(__fsL106698.bi.name)+"</h2>"
   +'<p class="muted">'+esc(spWh(__fsL106698.bb.whId).name)+" · 现存 "+__fsL106698.bb.qty+esc(__fsL106698.bi.unit)
   +" · 生产 "+esc(__fsL106698.bb.prodDate)+" · 到期 "+esc(__fsL106698.bb.expDate)
   +(__fsL106698.bb.supBatch?" · 供应商批次 "+esc(__fsL106698.bb.supBatch):"")+"</p>"
   +'<div class="cx-form"><label class="f"><span>报损数量</span>'
   +'<input type="number" id="sc-qty" value="'+__fsL106698.bb.qty+'" min="0" max="'+__fsL106698.bb.qty+'" step="any"></label>'
   +'<label class="f"><span>报损原因</span><select id="sc-reason">'
   +"<option>过期</option><option>变质</option><option>破损</option><option>其他</option></select></label>"
   +'<label class="f"><span>说明</span><input id="sc-note" placeholder="报损说明"></label>'
   +'<label class="f"><span>操作人</span><input id="sc-by" value="'+esc(__fsL106698.operator)+'"></label></div>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-sact="batch-scrap-save" data-v="'+__fsL106698.bb.id+'">确认报损</button></div>',true);
  return {__b:1};}
}
function __fsg106735(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "batch-scrap":{__m=1;var __fso106985=__fsc106984(__fsL106698);if(__fso106985){if(__fso106985.__r||__fso106985.__c)return __fso106985;if(__fso106985.__b)return {__m:1}}return __fsf106780(__fsL106698)}}if(__m===2)return __fsf106780(__fsL106698);if(__m)return {__m:1};return __fsg106736(__fsL106698);}
function __fsc106986(__fsL106698){
__fsL106698.bb2=(__fsL106698.sp.batches.filter(function(b){return b.id===__fsL106698.v})[0]);
if(!__fsL106698.bb2){toast("批次不存在，不能重复报损");return {__b:1};}
__fsL106698.sq=(parseFloat($("#sc-qty").value)||0);
__fsL106698.sby=(($("#sc-by").value||"").trim());
if(__fsL106698.sq<=0||__fsL106698.sq>__fsL106698.bb2.qty+0.001){toast("报损数量须大于0且不超过现存 "+__fsL106698.bb2.qty);return {__b:1};}
if(!__fsL106698.sby){toast("请填操作人");return {__b:1};}
__fsL106698.si=(spItem(__fsL106698.bb2.itemId));
__fsL106698.up=(__fsL106698.bb2.unitPrice||0);
if(!__fsL106698.up){__fsL106698.pp=((__fsL106698.si.prices||[]).filter(function(x){
    return x.supplierId===__fsL106698.bb2.supplierId})[0]||spBestPrice(__fsL106698.si));__fsL106698.up=__fsL106698.pp?__fsL106698.pp.price:0}
__fsL106698.sp.scraps=__fsL106698.sp.scraps||[];
}
function __fsc106987(__fsL106698){
__fsL106698.sp.scraps.unshift({id:uid("sc"),batchId:__fsL106698.bb2.id,itemId:__fsL106698.bb2.itemId,whId:__fsL106698.bb2.whId,
   qty:__fsL106698.sq,unit:__fsL106698.si.unit,amount:Math.round(__fsL106698.sq*__fsL106698.up*100)/100,
   reason:$("#sc-reason").value,note:($("#sc-note").value||"").trim(),
   by:__fsL106698.sby,t:localToday()+" "+nowT(),
   prodDate:__fsL106698.bb2.prodDate,expDate:__fsL106698.bb2.expDate,supBatch:__fsL106698.bb2.supBatch||"",
   supplierId:__fsL106698.bb2.supplierId||""});
__fsL106698.bb2.qty=Math.round((__fsL106698.bb2.qty-__fsL106698.sq)*100)/100;
if(__fsL106698.bb2.qty<=0)__fsL106698.sp.batches=__fsL106698.sp.batches.filter(function(b){return b.id!==__fsL106698.v});
save();
closeModal();
render();
toast("报损已记录 "+__fsL106698.sq+__fsL106698.si.unit);
return {__b:1};
}
function __fsg106736(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "batch-scrap-save":{__m=1;var __fso106988=__fsc106986(__fsL106698);if(!__fso106988)__fso106988=__fsc106987(__fsL106698);if(__fso106988){if(__fso106988.__r||__fso106988.__c)return __fso106988;if(__fso106988.__b)return {__m:1}}return __fsf106781(__fsL106698)}}if(__m===2)return __fsf106781(__fsL106698);if(__m)return {__m:1};return __fsg106737(__fsL106698);}
function __fsc106989(__fsL106698){
spModalSupplier(null);
return {__b:1};
}
function __fsg106737(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "supplier-new":{__m=1;var __fso106990=__fsc106989(__fsL106698);if(__fso106990){if(__fso106990.__r||__fso106990.__c)return __fso106990;if(__fso106990.__b)return {__m:1}}return __fsf106782(__fsL106698)}}if(__m===2)return __fsf106782(__fsL106698);if(__m)return {__m:1};return __fsg106738(__fsL106698);}
function __fsc106991(__fsL106698){
spModalSupplier(spSupplier(__fsL106698.v));
return {__b:1};
}
function __fsg106738(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "supplier-edit":{__m=1;var __fso106992=__fsc106991(__fsL106698);if(__fso106992){if(__fso106992.__r||__fso106992.__c)return __fso106992;if(__fso106992.__b)return {__m:1}}return __fsf106783(__fsL106698)}}if(__m===2)return __fsf106783(__fsL106698);if(__m)return {__m:1};return __fsg106739(__fsL106698);}
function __fsc106993(__fsL106698){
{
  __fsL106698.sn=(($("#su-name").value||"").trim());
  if(!__fsL106698.sn){toast("请填供应商名称");return {__b:1};}
  __fsL106698.su=(__fsL106698.v?spSupplier(__fsL106698.v):{id:uid("sup"),qualStatus:"待审核"});
  __fsL106698.su.name=__fsL106698.sn;__fsL106698.su.contact=$("#su-contact").value;__fsL106698.su.phone=$("#su-phone").value;
  __fsL106698.su.cat=$("#su-cat").value;__fsL106698.su.license=$("#su-license").value;
  __fsL106698.su.foodLic=$("#su-foodlic").value;__fsL106698.su.licExpire=$("#su-expire").value;
  __fsL106698.su.terms=parseInt($("#su-terms").value,10)||30;
  __fsL106698.su.score={ontime:parseInt($("#su-ontime").value,10)||0,
   quality:parseInt($("#su-quality").value,10)||0,
   price:parseInt($("#su-price").value,10)||0,
   service:parseInt($("#su-service").value,10)||0};
  if(!__fsL106698.v)__fsL106698.sp.suppliers.push(__fsL106698.su);
  save();closeModal();render();toast("供应商已保存");return {__b:1};}
}
function __fsg106739(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "supplier-save":{__m=1;var __fso106994=__fsc106993(__fsL106698);if(__fso106994){if(__fso106994.__r||__fso106994.__c)return __fso106994;if(__fso106994.__b)return {__m:1}}return __fsf106784(__fsL106698)}}if(__m===2)return __fsf106784(__fsL106698);if(__m)return {__m:1};return __fsg106740(__fsL106698);}
function __fsc106995(__fsL106698){
{__fsL106698.su2=(spSupplier(__fsL106698.v));
  if(!__fsL106698.su2.license||!__fsL106698.su2.foodLic){toast("营业执照和食品经营许可证都要齐全才能审核通过");return {__b:1};}
  if(__fsL106698.su2.licExpire<localToday()){toast("证照已过期，请先更新证照到期日");return {__b:1};}
  __fsL106698.su2.qualStatus="已审核";save();render();toast("资质审核通过，可以采购");return {__b:1};}
}
function __fsg106740(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "supplier-qual":{__m=1;var __fso106996=__fsc106995(__fsL106698);if(__fso106996){if(__fso106996.__r||__fso106996.__c)return __fso106996;if(__fso106996.__b)return {__m:1}}return __fsf106785(__fsL106698)}}if(__m===2)return __fsf106785(__fsL106698);if(__m)return {__m:1};return __fsg106741(__fsL106698);}
function __fsc106997(__fsL106698){
spTab="finance";
render();
return {__b:1};
}
function __fsg106741(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "supplier-bill":{__m=1;var __fso106998=__fsc106997(__fsL106698);if(__fso106998){if(__fso106998.__r||__fso106998.__c)return __fso106998;if(__fso106998.__b)return {__m:1}}return __fsf106786(__fsL106698)}}if(__m===2)return __fsf106786(__fsL106698);if(__m)return {__m:1};return __fsg106742(__fsL106698);}
function __fsc106999(__fsL106698){
{
  __fsL106698.unbilled=(__fsL106698.sp.purchases.filter(function(p){
   return p.status==="已入库"&&!p.billed}));
  if(!__fsL106698.unbilled.length){toast("没有未对账的已入库采购单");return {__b:1};}
  __fsL106698.bySup=({});
  __fsL106698.unbilled.forEach(function(p){p.billed=true;
   if(!__fsL106698.bySup[p.supplierId])__fsL106698.bySup[p.supplierId]={amount:0,ids:[]};
   __fsL106698.bySup[p.supplierId].amount+=p.total;__fsL106698.bySup[p.supplierId].ids.push(p.id)});
  Object.keys(__fsL106698.bySup).forEach(function(sid){
   __fsL106698.sp.bills.unshift({id:uid("bl"),supplierId:sid,
    period:localToday().slice(0,7),amount:__fsL106698.bySup[sid].amount,paid:0,
    invoice:"未开票",status:"待对账",t:localToday(),
    purchaseIds:__fsL106698.bySup[sid].ids})});
  save();render();toast("对账单已生成，请确认对账");return {__b:1};}
}
function __fsg106742(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "bill-gen":{__m=1;var __fso107000=__fsc106999(__fsL106698);if(__fso107000){if(__fso107000.__b)break;if(__fso107000.__r||__fso107000.__c)return __fso107000}}case "bill-confirm":{__m=2}case "bill-invoice":{__m=2}}if(__m===2)return __fsf106787(__fsL106698);if(__m)return {__m:1};return __fsg106743(__fsL106698);}
function __fsc107001(__fsL106698){
{
  __fsL106698.bl=(__fsL106698.sp.bills.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.bl)return {__b:1};
  if(__fsL106698.act==="bill-confirm"&&!__fsL106698.spGuard(__fsL106698.bl,"待对账","确认对账"))return {__b:1};
  if(__fsL106698.act==="bill-invoice"&&__fsL106698.bl.invoice!=="未开票"){
   toast("发票已登记，不能重复登记");return {__b:1};}
  if(__fsL106698.act==="bill-pay"&&(__fsL106698.bl.status==="待对账"||__fsL106698.bl.amount<=__fsL106698.bl.paid)){
   toast("当前状态「"+__fsL106698.bl.status+"」，不能付款");return {__b:1};}
  if(__fsL106698.act==="bill-confirm"){__fsL106698.bl.status="已对账";save();render();toast("对账已确认")}
  else if(__fsL106698.act==="bill-invoice"){__fsL106698.bl.invoice="已开票";save();render();toast("发票已登记")}
  else{
   showModal("<h2>付款 · "+esc(spSupplier(__fsL106698.bl.supplierId).name)+"</h2>"
    +'<p class="muted">应付 '+money(__fsL106698.bl.amount)+" · 已付 "+money(__fsL106698.bl.paid)
    +" · 未付 "+money(__fsL106698.bl.amount-__fsL106698.bl.paid)+"</p>"
    +'<div class="cx-form"><label class="f"><span>付款金额</span>'
    +'<input type="number" id="pay-amt" value="'+(__fsL106698.bl.amount-__fsL106698.bl.paid)+'" min="0" step="any"></label>'
    +'<label class="f"><span>付款方式</span><select id="pay-method">'
    +"<option>银行转账</option><option>微信</option><option>支付宝</option><option>现金</option></select></label></div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-sact="bill-pay-save" data-v="'+__fsL106698.bl.id+'">确认付款</button></div>',true)}
  return {__b:1};}
}
function __fsg106743(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "bill-pay":{__m=1;var __fso107002=__fsc107001(__fsL106698);if(__fso107002){if(__fso107002.__r||__fso107002.__c)return __fso107002;if(__fso107002.__b)return {__m:1}}return __fsf106788(__fsL106698)}}if(__m===2)return __fsf106788(__fsL106698);if(__m)return {__m:1};return __fsg106744(__fsL106698);}
function __fsc107003(__fsL106698){
{
  __fsL106698.bl2=(__fsL106698.sp.bills.filter(function(x){return x.id===__fsL106698.v})[0]);
  if(!__fsL106698.bl2||__fsL106698.bl2.status==="待对账"||__fsL106698.bl2.amount<=__fsL106698.bl2.paid){
   toast("当前状态「"+((__fsL106698.bl2&&__fsL106698.bl2.status)||"不存在")+"」，不能重复付款");return {__b:1};}
  __fsL106698.amt=(parseFloat($("#pay-amt").value)||0);
  if(__fsL106698.amt<=0){toast("请填付款金额");return {__b:1};}
  if(__fsL106698.amt>__fsL106698.bl2.amount-__fsL106698.bl2.paid+0.005){
   toast("付款金额超过未付 "+money(__fsL106698.bl2.amount-__fsL106698.bl2.paid)+"，请核对");return {__b:1};}
  __fsL106698.bl2.paid+=__fsL106698.amt;
  if(__fsL106698.bl2.paid>=__fsL106698.bl2.amount)__fsL106698.bl2.status="已付款";
  __fsL106698.sp.payments.unshift({id:uid("pay"),supplierId:__fsL106698.bl2.supplierId,
   amount:__fsL106698.amt,t:localToday()+" "+nowT(),method:$("#pay-method").value});
  save();closeModal();render();toast("付款已登记 "+money(__fsL106698.amt));return {__b:1};}
}
function __fsg106744(__fsL106698){var __m=0;switch(__fsL106698.__fsdisc106700){case "bill-pay-save":{__m=1;var __fso107004=__fsc107003(__fsL106698);if(__fso107004){if(__fso107004.__b)break;if(__fso107004.__r||__fso107004.__c)return __fso107004}}}if(__m===2)return null;if(__m)return {__m:1};return null;}
function __fsc107006(__fsL106698){
__fsL106698.el=(__fsL106698.e.target.closest("[data-sact]"));
if(!__fsL106698.el)return {__r:1,v:undefined};
__fsL106698.act=(__fsL106698.el.getAttribute("data-sact"));__fsL106698.v=(__fsL106698.el.getAttribute("data-v"));__fsL106698.sp=(spEnsure());
__fsL106698.__fsdisc106700=(__fsL106698.act);var __fso107005=__fsg106701(__fsL106698);if(__fso107005&&(__fso107005.__r||__fso107005.__c))return __fso107005;
}
document.addEventListener("click",function (e){var __fsL106698={__this:this,__args:arguments};__fsL106698.e=e;var __hs=[__fsc106699,__fsc107006];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106698);if(__o&&__o.__r)return __o.v}});

/* ================= 防攻击：登录锁定 / 权限校验 / 数据加密 / 备份恢复 / 异常拦截 ================= */
var secTab="check",secLocked=false,secIdleTimer=null,secSensTimes=[],secSensBlockUntil=0;
var SEC_ROLES=["集团总经理","店长","收银","服务员"];
var SEC_MODULES=[["biz","营业"],["fast","快餐"],["bills","账单"],["reports","报表"],
 ["marketing","营销"],["members","会员"],["stock","库存"],["reserve","预订"],
 ["chat","通讯中心"],["group","集团管理（含供应链）"],
 ["store","店面设置"],["miniapp","小程序"],["system","系统设置"],["custom","自定义"],["tools","工具"],
 ["printers","打印"],["devices","设备"],["monitor","网络监控"],
 ["call","等位"],["delivery","外卖"],["finance","财务"],["security","安全防护"],
 ["holds","挂单"],["people","人员"],["boss","老板AI管家"],["smart","智能中心"],
 ["waiter","服务员5G点餐"],["service","客服"],["bakery","烘焙"],["data","数据"]];
