/* split-gpt products 抽取: 原 modules/print/07-params-receipt/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function dishActivityOn(d){
 var c=ensurePriceCfg();
 if(!c.activityOn||!(d.activityPrice>0))return false;
 var t=today();
 if(d.activityStart&&t<d.activityStart)return false;
 if(d.activityEnd&&t>d.activityEnd)return false;
 return true}
function dishHasSpec(d){
 var c=ensurePriceCfg();
 return c.specOn&&d&&(d.specSmall>0||d.specMid>0||d.specLarge>0)}
function dishMarketState(d,table){
 if(!d)return{ok:true,mode:"",markets:[],cur:null,reason:""};
 var chk=marketBindCheck(["dishes"],[d.id],table);
 if(chk.ok)return{ok:true,mode:"",markets:chk.markets,cur:chk.cur,reason:""};
 return{ok:false,mode:chk.markets[0].dishMode==="hide"?"hide":"grey",
  markets:chk.markets,cur:chk.cur,reason:chk.reason}}
function dishPriceNow(d,table){
 if(!d)return{price:0,label:""};
 if(dishActivityOn(d))return{price:d.activityPrice,label:"活动价"};
 if(isRetailMode()&&d.nearOff>0&&d.nearOff<100){
  var _st=retailBatchState(d);
  if(_st&&_st.near)return{price:Math.round(d.price*d.nearOff)/100,label:"临期特价"}}
 if(table===undefined){var _ct=(typeof curTable!=="undefined"&&curTable)?tableById(curTable):null;
  table=_ct||null}
 var m=marketNow(table);
 if(m){var mp=(d.marketPrices&&d.marketPrices[m.id]>0)?d.marketPrices[m.id]
   :(d[m.id+"Price"]>0?d[m.id+"Price"]:0);
  if(mp>0)return{price:mp,label:m.name+"价"}}
 return{price:d.price,label:""}}
function mkDishBindGroup(m){
 var sel=m.dishes||[];
 var h='<div class="mk-bind-group"><h4>绑定套餐/菜品（只在这个市别可点，可改市别价）</h4>';
 if(!(S.dishes||[]).length)return h+'<span class="mk-bind-empty">暂无可绑的</span></div></div>';
 var rows=(S.dishes||[]).map(function(d){
  var mv=m.id&&d.marketPrices&&d.marketPrices[m.id]>0?d.marketPrices[m.id]
   :(m.id&&d[m.id+"Price"]>0?d[m.id+"Price"]:"");
  return '<div class="mk-bind-item mk-dish-item"'
   +(sel.indexOf(d.id)>=0?"":' style="display:none"')
   +'><label class="mk-dish-check">'
   +'<input type="checkbox" class="mk-b-dish" value="'+esc(d.id)+'"'
   +(sel.indexOf(d.id)>=0?" checked":"")+'> <span><b>'
   +esc((d.combo?"套餐 · ":"")+d.name)+'</b><small>'
   +esc(d.cat||"")+(d.cat?" · ":"")+'原价 '+money(d.price)+'</small></span></label>'
   +'<label class="mk-dish-price"><span>市别价</span>'
   +'<input type="number" class="mk-dish-price-input" data-dish-id="'+esc(d.id)
   +'" min="0" step="0.01" inputmode="decimal" value="'+mv
   +'" placeholder="同原价" aria-label="'+esc(d.name)+'市别价"></label></div>'}).join("");
 var items=(S.dishes||[]).map(function(d){
  return [d.id,(d.combo?"套餐 · ":"")+d.name+" · 原价 "+money(d.price),d.cat||"其他"]});
 return h+multiPickHtml("mkdish-"+(++_multiSeq),"绑定套餐/菜品",items,sel,"",
  false,false,'<div class="mk-dish-list">'+rows+"</div>")+"</div>"}
