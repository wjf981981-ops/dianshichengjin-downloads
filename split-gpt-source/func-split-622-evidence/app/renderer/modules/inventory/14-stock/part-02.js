/* split-deep2: modules/inventory/14-stock.js 第784-1570行 (part 2/6), 须按 loader 顺序加载, 函数体逐字未改 */
function sbiOpen(keep){ensureStockCfg();
 if(!keep||!sbi){var draft=(S.inboundDocs||[]).filter(function(d){
   return d.status==="草稿"})[0];
  if(draft)sbiLoadDoc(draft);else sbi=sbiBlank()}
 var pending=S.purchaseOrders.filter(function(p){
  return p.status==="待到货"||p.status==="部分到货"});
 var people=sbiPeople();
 var chip=function(f,label){return '<button type="button" class="chip'
  +(sbi.filter===f?" on":"")+'" onclick="sbiSetFilter(\''+escJs(f)+'\')">'
  +label+"</button>"};
 showModal("<h2>"+(sbi.editId?"编辑入库单":"批量快速入库")+" · "+esc(sbi.no)+"</h2>"
  +'<div class="sbi-head">'
  +'<label class="f"><span>入库类型</span><select id="sbi-type" onchange="sbiSyncHead()">'
  +["采购入库","后厨退料","调拨退回","其他入库"].map(function(t){
    return "<option"+(sbi.type===t?" selected":"")+">"+t+"</option>"}).join("")
  +'</select></label><label class="f"><span>供应商</span>'
  +'<select id="sbi-supplier" onchange="sbiSyncHead()"><option value="">请选择</option>'
  +S.suppliers.map(function(x){return "<option"
    +(sbi.supplier===x.name?" selected":"")+">"+esc(x.name)+"</option>"}).join("")
  +'</select></label><label class="f"><span>收货仓库</span>'
  +'<select id="sbi-warehouse" onchange="sbiSyncHead()">'
  +S.warehouses.map(function(w){return "<option"
    +(sbi.warehouse===w?" selected":"")+">"+esc(w)+"</option>"}).join("")
  +'</select></label><label class="f"><span>经办人</span>'
  +(people.length?'<select id="sbi-by" onchange="sbiSyncHead()">'
    +people.map(function(n){return "<option"
      +(sbi.by===n?" selected":"")+">"+esc(n)+"</option>"}).join("")+"</select>"
    :'<input id="sbi-by" value="'+esc(sbi.by)+'" onchange="sbiSyncHead()">')
  +'</label><label class="f"><span>关联采购单</span>'
  +'<select id="sbi-source" onchange="sbiSourceChange(this)">'
  +'<option value="">不关联，直接入库</option>'
  +pending.map(function(p){return '<option value="'+p.id+'"'
    +(sbi.sourcePoId===p.id?" selected":"")+">"+esc(p.no)+" · "
    +esc(p.supplier)+"</option>"}).join("")
  +"</select></label></div>"
  +'<label class="f"><span>粘贴送货单（一行一种：原料 数量 单位 单价 到期日）</span>'
  +'<textarea id="sbi-paste" class="sbi-paste" '
  +'placeholder="五花肉 20 斤 14&#10;土豆,30,1.8&#10;可乐 2 箱 48" '
  +'oninput="sbi.paste=this.value">'+esc(sbi.paste)+"</textarea></label>"
  +'<div class="sbi-tools"><button type="button" class="btn pri big" style="font-size:19px;padding:14px 28px" '
  +'onclick="sbiSetFilter(\'all\');var q=document.querySelector(\'.sbi-tools input[type=search]\');if(q)q.focus()">＋ 添加原料</button>'
  +'<button type="button" class="btn pri" '
  +'onclick="sbiParsePaste()">解析并填入</button>'
  +'<button type="button" class="btn" onclick="sbiQuick(\'suggest\')">低库存建议量</button>'
  +'<button type="button" class="btn" onclick="sbiQuick(\'last\')">上次入库量</button>'
  +'<button type="button" class="btn" onclick="sbiQuick(\'supplier\')">本供应商常用货</button>'
  +'<button type="button" class="btn" onclick="sbiQuick(\'clear\')">清空数量</button></div>'
  +'<div class="sbi-tools">'+chip("cat","按分类")+chip("all","全部原料")
  +chip("low","低库存")+chip("supplier","本供应商")+chip("filled","已填")
  +'<input type="search" placeholder="搜原料名/分类/供应商/条码" value="'+esc(sbi.q)
  +'" oninput="sbi.q=this.value;sbiRefreshList()"></div>'
  +(sbi.filter==="cat"&&!(sbi.q||"").trim()
    ?'<div class="multi-cats" style="margin-bottom:8px">'
     +'<button type="button" class="multi-cat'+(!sbi.cat1?" on":"")
     +'" onclick="sbiSetCat(\'\',\'\')">全部分类</button>'
     +Object.keys(stockCatTree())
       .map(function(c1){var n=S.inventory.filter(function(i){
          return (i.cat1||"未分类")===c1}).length;
         return '<button type="button" class="multi-cat'
          +(sbi.cat1===c1&&!sbi.cat2?" on":"")+'" data-c1="'+esc(c1)
          +'" onclick="sbiSetCat(this.dataset.c1,\'\')">'
          +esc(c1)+"（"+n+"）</button>"}).join("")
     +(sbi.cat1?Array.from(new Set(S.inventory.filter(function(i){
          return (i.cat1||"未分类")===sbi.cat1})
         .map(function(i){return i.cat2||"其他"})))
        .map(function(c2){var n=S.inventory.filter(function(i){
           return (i.cat1||"未分类")===sbi.cat1&&(i.cat2||"其他")===c2}).length;
          return '<button type="button" class="multi-cat'
           +(sbi.cat2===c2?" on":"")+'" data-c2="'+esc(c2)
           +'" onclick="sbiSetCat(sbi.cat1,this.dataset.c2)">'
           +esc(c2)+"（"+n+"）</button>"}).join(""):"")
     +"</div>":"")//'
  +'<div id="sbi-list" class="sbi-list">'+sbiRowsHtml()+"</div>"
  +'<div id="sbi-sum" class="sbi-sum">'+sbiSummaryHtml()+"</div>"
  +(sbi.editId?'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-act="stk-sbi-edit-save">保存修改</button></div>'
   :'<div class="foot"><button class="btn" data-act="stk-sbi-new">新建入库单</button>'
  +'<button class="btn" data-act="stk-sbi-draft">保存草稿</button>'
  +'<button class="btn big" data-act="stk-sbi-submit">提交审核</button>'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="stk-sbi-post">整单过账入库</button></div>'),true)}
/* 采购审批拦截：只有已批准（待到货/部分到货）的采购单能入库，
   待审批/已驳回/已取消/已收满一律拦，快速入库和到货验收共用 */
function poInboundBlock(po){
 if(!po)return "";
 if(po.status==="待到货"||po.status==="部分到货")return "";
 if(po.status==="申请待审批")
  return "采购单 "+po.no+" 还在待审批，批准后才能入库";
 if(po.status==="已驳回")return "采购单 "+po.no+" 已驳回，不能入库";
 if(po.status==="已取消")return "采购单 "+po.no+" 已取消，不能入库";
 return "采购单 "+po.no+" 状态是"+(po.status||"未知")+"，不能再入库"}
/* 采购单驳回/取消/删除时，关联申购单恢复待采购，可重新转采购 */
function poRestoreReq(po){
 if(!po||!po.reqId)return null;
 stk2Ensure();
 var r=S.stk2.reqs.filter(function(x){return x.id===po.reqId})[0];
 if(r&&r.status==="已转采购"){r.status="待采购";return r}
 return null}
function __fsc103792(__fsL103791){
if(stockPeriodLocked(localToday())){
  toast("会计期已结账锁定，不能改单据；先反月结");return {__r:1,v:undefined};}
if(sbi&&sbi.editId){toast("先保存修改，再点审核");return {__r:1,v:undefined};}
sbiSyncHead();
ensureStockCfg();
__fsL103791.rows=(sbiFilled());__fsL103791.errors=([]);
if(!__fsL103791.rows.length)__fsL103791.errors.push("先填至少一种原料数量");
if(sbi.type==="采购入库"&&!sbi.supplier)__fsL103791.errors.push("选供应商");
if(!sbi.warehouse)__fsL103791.errors.push("选收货仓库");
if(!sbi.by)__fsL103791.errors.push("选经办人");
__fsL103791.po=(sbi.sourcePoId?poById(sbi.sourcePoId):null);
if(sbi.sourcePoId&&!__fsL103791.po)__fsL103791.errors.push("关联采购单不存在");
if(__fsL103791.po&&poInboundBlock(__fsL103791.po))__fsL103791.errors.push(poInboundBlock(__fsL103791.po));
}
function __fsc103793(__fsL103791){
__fsL103791.rows.forEach(function(i){var l=sbi.lines[i.id],q=sbiStockQty(i,l),
  p=parseFloat(l.price);
  if(!(q>0))__fsL103791.errors.push(i.name+"数量不对");
  if(isNaN(p)||p<0)__fsL103791.errors.push(i.name+"单价不对");
  if(l.expire&&l.expire<localToday())__fsL103791.errors.push(i.name+"已过期不能入库");
  if(__fsL103791.po){var item=(__fsL103791.po.items||[]).filter(function(x){
     return x.name===i.name})[0];
   if(!item)__fsL103791.errors.push(i.name+"不在采购单 "+__fsL103791.po.no+" 里");
   else if(q>Math.max(0,(item.qty||0)-(item.receivedQty||0))+0.0001)
    __fsL103791.errors.push(i.name+"超过采购单剩余 "
     +Math.max(0,r3(item.qty-(item.receivedQty||0)))+i.unit)}});
}
function __fsc103794(__fsL103791){
if(__fsL103791.errors.length){sbi.msg=__fsL103791.errors.slice(0,4).join("；");
  sbiRefreshSummary();toast(sbi.msg);return {__r:1,v:undefined};}
__fsL103791.doc=(sbiSaveDraft(true));__fsL103791.lines=(sbiDocLines());__fsL103791.total=(sbiTotals().amt);
__fsL103791.lines.forEach(function(x){var i=invById(x.invId),oldCost=i.cost||0;
  if(sbi.supplier)i.supplier=sbi.supplier;
  invAdd(i,x.stockQty,x.stockPrice,x.expire,sbi.warehouse);
  stockLedgerAdd(sbi.type==="采购入库"?"采购入库":"入库",i,x.stockQty,
   __fsL103791.doc.no+" · "+sbi.type+(sbi.supplier?" · "+sbi.supplier:"")
   +" 单价 "+money(x.stockPrice)+"/"+i.unit
   +" · 经办 "+sbi.by+" · 成本价 "+money(oldCost)
   +" → "+money(i.cost||0)+"（"+S.stockRules.costMode+"）",
   x.amount,{by:sbi.by,wh:sbi.warehouse,no:__fsL103791.doc.no,docId:__fsL103791.doc.id});
  if(__fsL103791.po){var item=__fsL103791.po.items.filter(function(y){return y.name===i.name})[0];
   item.receivedQty=r3((item.receivedQty||0)+x.stockQty);
   item.price=x.stockPrice}});
if(__fsL103791.po){if(!Array.isArray(__fsL103791.po.acceptances))__fsL103791.po.acceptances=[];
  __fsL103791.po.acceptances.unshift({at:localToday()+" "+nowT(),by:sbi.by,
   wh:sbi.warehouse,docNo:__fsL103791.doc.no,items:__fsL103791.lines.map(function(x){
    return {name:x.name,ok:x.stockQty,rej:0,price:x.stockPrice}})});
  __fsL103791.po.status=__fsL103791.po.items.every(function(x){
    return (x.receivedQty||0)>=x.qty})?"已到货":"部分到货";
  __fsL103791.po.receivedAt=localToday()+" "+nowT();
  if(!__fsL103791.po.payStatus)__fsL103791.po.payStatus="未付"}
__fsL103791.doc.status="已过账";
__fsL103791.doc.lines=__fsL103791.lines;
__fsL103791.doc.total=__fsL103791.total;
__fsL103791.doc.postedAt=localToday()+" "+nowT();
delete __fsL103791.doc.draftLines;
log("批量快速入库",__fsL103791.doc.no+" "+__fsL103791.lines.length+" 种 "+money(__fsL103791.total)
  +(__fsL103791.po?" · 采购单 "+__fsL103791.po.no:""));
__fsL103791.doneNo=(__fsL103791.doc.no);__fsL103791.doneN=(__fsL103791.lines.length);
sbi=null;
save();
closeModal();
stockTab="buy";
view="stock";
render();
setTimeout(function(){var de=document.getElementById("doc-"+__fsL103791.doc.id);
  if(de){de.scrollIntoView({block:"center"});
   de.style.outline="3px solid var(--primary)";
   setTimeout(function(){de.style.outline=""},1800)}},80);
toast("入库单 "+__fsL103791.doneNo+" 已过账："+__fsL103791.doneN+" 种，合计 "+money(__fsL103791.total))
}
function sbiPost(){var __fsL103791={__this:this,__args:arguments};var __hs=[__fsc103792,__fsc103793,__fsc103794];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103791);if(__o&&__o.__r)return __o.v}}
/* 成本卡BOM：行绑定库存原料ID，单价默认跟随库存成本价（可锁定），
   单位可换算（公斤/克/斤/两、升/毫升、采购单位箱瓶件等），
   半成品（自身有配方）可作原料，售出按ID扣料 */
var UNIT_GROUPS=[{"公斤":1000,"千克":1000,"kg":1000,"斤":500,"两":50,"克":1,"g":1},
 {"升":1000,"L":1000,"l":1000,"毫升":1,"ml":1}];
function unitRate(from,to,inv){
 if(!from||!to||from===to)return 1;
 if(inv&&inv.buyUnit===from&&inv.unit===to)return inv.buyRate||1;
 if(inv&&inv.buyUnit===to&&inv.unit===from)return 1/(inv.buyRate||1);
 for(var g=0;g<UNIT_GROUPS.length;g++){
  var grp=UNIT_GROUPS[g];
  if(grp[from]!=null&&grp[to]!=null)return grp[from]/grp[to]}
 return null}
function ccUnitOptions(inv,sel){
 var opts=[];
 function add(u){if(u&&opts.indexOf(u)<0)opts.push(u)}
 if(inv){add(inv.unit);add(inv.buyUnit);
  UNIT_GROUPS.forEach(function(grp){
   if(grp[inv.unit]!=null)Object.keys(grp).forEach(add)})}
 add(sel);
 return opts}
function __fsc103796(__fsL103795){
__fsL103795.inv=(__fsL103795.x.invId?invById(__fsL103795.x.invId):null);
if(!__fsL103795.inv&&!__fsL103795.x.invId&&__fsL103795.x.name){__fsL103795.inv=invByName(__fsL103795.x.name);
  if(__fsL103795.inv)__fsL103795.x.invId=__fsL103795.inv.id}
__fsL103795.unit=(__fsL103795.x.unit||(__fsL103795.inv?__fsL103795.inv.unit:""));
__fsL103795.rate=(__fsL103795.inv?unitRate(__fsL103795.unit,__fsL103795.inv.unit,__fsL103795.inv):1);
if(__fsL103795.rate==null){__fsL103795.unit=__fsL103795.inv.unit;__fsL103795.rate=1}
__fsL103795.lock=(__fsL103795.x.priceLock!=null&&__fsL103795.x.priceLock!==""?+__fsL103795.x.priceLock:null);
}
function __fsc103797(__fsL103795){
if(__fsL103795.lock==null&&__fsL103795.x.price!=null&&__fsL103795.x.price!==""&&__fsL103795.inv
  &&Math.abs(+__fsL103795.x.price-(__fsL103795.inv.cost||0)*__fsL103795.rate)>0.001)__fsL103795.lock=+__fsL103795.x.price;
if(__fsL103795.inv&&__fsL103795.x.price!=null){__fsL103795.x.priceLock=__fsL103795.lock;delete __fsL103795.x.price}
}
function __fsc103798(__fsL103795){
return {__r:1,v:({invId:__fsL103795.inv?__fsL103795.inv.id:(__fsL103795.x.invId||""),name:__fsL103795.inv?__fsL103795.inv.name:(__fsL103795.x.name||""),
  qty:__fsL103795.x.qty,unit:__fsL103795.unit,loss:__fsL103795.x.loss||0,yield:__fsL103795.x.yield||100,
  priceLock:__fsL103795.lock,price:__fsL103795.lock!=null?__fsL103795.lock:(__fsL103795.inv?(__fsL103795.inv.cost||0)*__fsL103795.rate
   :(__fsL103795.x.price!=null?+__fsL103795.x.price:0)),
  bound:!!__fsL103795.inv,inv:__fsL103795.inv||null,rate:__fsL103795.rate})};
}
function ccBindItem(x){var __fsL103795={__this:this,__args:arguments};__fsL103795.x=x;var __hs=[__fsc103796,__fsc103797,__fsc103798];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103795);if(__o&&__o.__r)return __o.v}}
function costCardOf(d){
 ensureStockCfg();
 if(d.costCard&&Array.isArray(d.costCard.items)&&d.costCard.items.length)
  return {has:true,items:d.costCard.items.map(ccBindItem),
   seasoning:d.costCard.seasoning||0,labor:d.costCard.labor||0,
   other:d.costCard.other||0};
 var rec=S.recipes.filter(function(r){return r.dish===d.name&&grpStoreOk(r)})[0];
 if(rec&&rec.items.length)
  return {has:true,fromRecipe:true,items:rec.items.map(function(x){
    return ccBindItem({invId:x.invId,name:x.name,qty:x.qty,
     unit:x.unit,loss:0,yield:100})}),
   seasoning:0,labor:0,other:0};
 return {has:false,items:[],seasoning:0,labor:0,other:0}}
function ccEffQty(x){
 var b=x.bound!=null?x:ccBindItem(x);
 var y=b.yield>0?b.yield:100;
 return (b.qty||0)*(b.rate||1)*(1+(b.loss||0)/100)*100/y}
function costCardCalc(d,card){
 card=card||costCardOf(d);
 var mat=0,unbound=0;
 card.items.forEach(function(x){
  var b=x.bound!=null?x:ccBindItem(x);
  if(!b.bound)unbound++;
  mat+=(b.qty||0)*(1+(b.loss||0)/100)*100/(b.yield>0?b.yield:100)
   *(b.price||0)});
 var total=card.has?mat+(card.seasoning||0)+(card.labor||0)+(card.other||0)
  :(d.cost||0);
 return {has:card.has,material:r2(mat),seasoning:card.seasoning||0,
  labor:card.labor||0,other:card.other||0,total:r2(total),unbound:unbound,
  margin:d.price?Math.round((d.price-total)/d.price*1000)/10:0,
  costRate:d.price?Math.round(total/d.price*1000)/10:0}}
/* split-gpt: refreshDishCosts 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function ccCats(){
 var cats=[];
 S.inventory.forEach(function(i){
  var pth=invCatPath(i);
  if(cats.indexOf(pth)<0)cats.push(pth)});
 return cats.sort()}
function ccNameOptions(cat,selId){
 var list=S.inventory.filter(function(i){
  return invCatPath(i)===cat&&(i.enabled!==false||i.id===selId)});
 if(!list.length)list=S.inventory.filter(function(i){
  return i.enabled!==false||i.id===selId});
 return list.map(function(i){
  return '<option value="'+i.id+'"'+(i.id===selId?" selected":"")+">"
   +esc(i.name)+(i.cat1==="半成品"?"（半成品）":"")+"</option>"}).join("")}
function ccRowHtml(x){
 x=x||{};var b=ccBindItem(x);
 var inv=b.inv||S.inventory[0]||{};
 var cat=b.inv?invCatPath(b.inv):(inv.id?invCatPath(inv):"其他/其他/其他");
 var selId=b.inv?b.inv.id:(x.name?"":inv.id);
 if(!b.inv&&!x.name&&inv.id)b=ccBindItem({invId:inv.id,qty:x.qty});
 var locked=b.priceLock!=null;
 return '<div class="cc-row cc-item'+(x.name&&!b.bound?" cc-unbound":"")+'">'
  +'<select class="cc-cat" aria-label="三级分类">'
  +ccCats().map(function(c){
    return '<option'+(c===cat?" selected":"")+">"+esc(c)+"</option>"}).join("")
  +"</select>"
  +'<select class="cc-name" aria-label="绑定原料">'
  +(x.name&&!b.bound?'<option value="" selected>'+esc(x.name)
    +'（未绑定）</option>':"")
  +ccNameOptions(cat,selId)+"</select>"
  +'<input class="cc-qty" type="number" step="0.01" min="0" aria-label="每份净用量" value="'
  +(x.qty==null?"":x.qty)+'" placeholder="净用量">'
  +'<select class="cc-unit" aria-label="用量单位">'
  +ccUnitOptions(b.inv,b.unit).map(function(u){
    return '<option'+(u===b.unit?" selected":"")+">"+esc(u)+"</option>"}).join("")
  +"</select>"
  +'<input class="cc-price" type="number" step="0.01" min="0" aria-label="单价" value="'
  +r2(b.price||0)+'"'+(locked?"":" disabled")+'>'
  +'<label class="cc-lock"><input type="checkbox" class="cc-lockchk"'
  +(locked?" checked":"")+'>锁定价</label>'
  +'<input class="cc-loss" type="number" step="0.5" min="0" aria-label="损耗百分比" value="'+(x.loss||0)+'">'
  +'<input class="cc-yield" type="number" step="1" min="1" max="100" aria-label="出成率百分比" value="'+(x.yield||100)+'">'
  +'<b class="cc-sub">0.00</b>'
  +'<button class="mini red" data-act="cc-del-row" aria-label="删这一行">✕</button></div>'}
function __fsc103800(__fsL103799){
__fsL103799.items=([]);
$$("#ccRows .cc-item").forEach(function(row){
  var invId=row.querySelector(".cc-name").value;
  var inv=invById(invId);
  var qty=parseFloat(row.querySelector(".cc-qty").value)||0;
  var locked=row.querySelector(".cc-lockchk").checked;
  var price=parseFloat(row.querySelector(".cc-price").value);
  var loss=parseFloat(row.querySelector(".cc-loss").value)||0;
  var yld=parseFloat(row.querySelector(".cc-yield").value)||100;
  if(yld<=0||yld>100)yld=100;
  if(inv&&qty>0)__fsL103799.items.push({invId:inv.id,name:inv.name,qty:qty,
   unit:row.querySelector(".cc-unit").value||inv.unit,loss:loss,yield:yld,
   priceLock:locked&&!isNaN(price)?price:null})});
}
function __fsc103801(__fsL103799){
return {__r:1,v:({has:true,items:__fsL103799.items,
  seasoning:parseFloat(($("#cc-seasoning")||{}).value)||0,
  labor:parseFloat(($("#cc-labor")||{}).value)||0,
  other:parseFloat(($("#cc-other")||{}).value)||0})};
}
function ccCollect(){var __fsL103799={__this:this,__args:arguments};var __hs=[__fsc103800,__fsc103801];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103799);if(__o&&__o.__r)return __o.v}}
function ccRefresh(){
 var d=dishById(window._ccDishId);if(!d)return;
 $$("#ccRows .cc-item").forEach(function(row){
  var inv=invById(row.querySelector(".cc-name").value);
  var unit=row.querySelector(".cc-unit").value;
  var locked=row.querySelector(".cc-lockchk").checked;
  var priceEl=row.querySelector(".cc-price");
  priceEl.disabled=!locked;
  if(inv&&!locked){
   var rate=unitRate(unit,inv.unit,inv);
   priceEl.value=r2((inv.cost||0)*(rate==null?1:rate))}
  var qty=parseFloat(row.querySelector(".cc-qty").value)||0;
  var price=parseFloat(priceEl.value)||0;
  var loss=parseFloat(row.querySelector(".cc-loss").value)||0;
  var yld=parseFloat(row.querySelector(".cc-yield").value)||100;
  if(yld<=0||yld>100)yld=100;
  row.querySelector(".cc-sub").textContent=
   money(qty*(1+loss/100)*100/yld*price)});
 var c=costCardCalc(d,ccCollect());
 var box=$("#cc-sum");if(!box)return;
 box.innerHTML=[["原料成本",money(c.material)],["调料+人工+其他",
   money(c.seasoning+c.labor+c.other)],["每份总成本",money(c.total)],
  ["售价",money(d.price)],["毛利额",money(d.price-c.total)],
  ["毛利率",c.margin+"%"],["成本率",c.costRate+"%"]]
  .map(function(a){return '<div><div class="l">'+a[0]
   +'</div><div class="v">'+a[1]+"</div></div>"}).join("")}
function costCardModal(dishId){
 ensureStockCfg();
 var d=dishById(dishId);if(!d)return;
 window._ccDishId=dishId;
 var card=costCardOf(d);
 var rows=card.items.length?card.items:[{}];
 showModal("<h2>成本卡 · "+esc(d.name)+"</h2>"
  +'<p class="muted">售价 '+money(d.price)+" · "+esc(d.cat)
  +" · 原料绑定库存，单价默认跟随库存成本价，勾锁定价才固定；售出按绑定原料自动扣料</p>"
  +'<div id="ccWrap"><div class="cc-row cc-head"><span>原料分类</span><span>绑定原料</span><span>每份净用量</span>'
  +"<span>单位</span><span>单价（元）</span><span>价格</span><span>损耗%</span><span>出成率%</span><span>小计</span><span></span></div>"
  +'<div id="ccRows">'+rows.map(ccRowHtml).join("")+"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn" data-act="cc-add-row">＋ 加一种原料</button></div>'
  +'<div class="row" style="margin-top:14px"><span class="muted">原料不在库存里：</span>'
  +'<input id="cc-new-name" placeholder="新原料名" style="width:130px">'
  +'<input id="cc-new-unit" placeholder="单位 斤/个/瓶" style="width:110px">'
  +'<input id="cc-new-price" type="number" step="0.01" placeholder="单价" style="width:100px">'
  +'<button class="btn" data-act="cc-add-new">加到库存并绑定</button></div>'
  +'<div class="mp-form">'
  +'<label class="f"><span>调料成本（元/份）</span><input id="cc-seasoning" type="number" step="0.01" min="0" value="'+card.seasoning+'"></label>'
  +'<label class="f"><span>人工成本（元/份）</span><input id="cc-labor" type="number" step="0.01" min="0" value="'+card.labor+'"></label>'
  +'<label class="f"><span>其他成本（元/份）</span><input id="cc-other" type="number" step="0.01" min="0" value="'+card.other+'"></label>'
  +"</div>"
  +'<div class="cc-sum" id="cc-sum"></div></div>'
  +'<div class="foot">'
  +(card.has?'<button class="btn" data-act="cc-clear" data-id="'+d.id+'">清空成本卡</button>':"")
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="cc-save" data-id="'+d.id+'">保存成本卡</button></div>',true);
 var wrap=$("#ccWrap");
 wrap.addEventListener("input",ccRefresh);
 wrap.addEventListener("change",function(e){
  var row=e.target.closest?e.target.closest(".cc-item"):null;
  if(row&&(e.target.classList.contains("cc-cat")
   ||e.target.classList.contains("cc-name"))){
   if(e.target.classList.contains("cc-cat"))
    row.querySelector(".cc-name").innerHTML=
     ccNameOptions(e.target.value,"");
   var inv=invById(row.querySelector(".cc-name").value);
   if(inv){row.classList.remove("cc-unbound");
    row.querySelector(".cc-cat").value=invCatPath(inv);
    row.querySelector(".cc-unit").innerHTML=
     ccUnitOptions(inv,inv.unit).map(function(u){
      return "<option>"+esc(u)+"</option>"}).join("")}}
  ccRefresh()});
 ccRefresh()}
/* 采购单弹窗：多项原料一张单 */
function poRowHtml(x){
 x=x||{};var inv=invByName(x.name)||S.inventory[0]||{};
 return '<div class="cc-row po-item" style="grid-template-columns:minmax(140px,1.4fr) 110px 110px 90px 34px">'
  +'<select class="po-name" aria-label="采购原料">'
  +S.inventory.map(function(i){
    return '<option'+(i.name===(x.name||inv.name)?" selected":"")+">"
     +esc(i.name)+"（剩"+i.qty+esc(i.unit)+"）</option>"}).join("")+"</select>"
  +'<input class="po-qty" type="number" step="0.1" min="0" aria-label="采购数量" value="'+(x.qty||10)+'">'
  +'<input class="po-price" type="number" step="0.01" min="0" aria-label="采购单价" value="'
  +(x.price!=null?x.price:(inv.cost||0))+'">'
  +'<b class="po-sub">0.00</b>'
  +'<button class="mini red" data-act="po-row-del" aria-label="删这一行">✕</button></div>'}
function poRefresh(){
 var total=0;
 $$("#poRows .po-item").forEach(function(row){
  var q=parseFloat(row.querySelector(".po-qty").value)||0;
  var p=parseFloat(row.querySelector(".po-price").value)||0;
  row.querySelector(".po-sub").textContent=money(q*p);total+=q*p});
 var t=$("#po-total");if(t)t.textContent="预估总金额 "+money(total)}
function poModal(pref){
 ensureStockCfg();pref=pref||{};
 stk2Ensure();
 showModal("<h2>"+(pref.editId?"修改采购单":"新建采购")+"</h2>"
  +'<div class="mp-form"><label class="f"><span>单据名称</span><input id="po-docname" value="'+esc(pref.docName||"采购单")+'"></label>'
  +'<label class="f"><span>到货日期</span><input id="po-arrive" type="date" value="'+esc(pref.arrive||daysAgo(-1))+'"></label>'
  +'<label class="f"><span>供应商</span><select id="po-sup2">'
  +S.suppliers.map(function(s){return "<option"
   +(s.name===pref.supplier?" selected":"")+">"+esc(s.name)+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="row" style="margin:10px 0;gap:8px;flex-wrap:wrap">'
  +'<select id="po-req-pick" style="min-width:200px"><option value="">选择申购单</option>'
  +S.stk2.reqs.filter(function(r){return r.status!=="已转采购"}).map(function(r){
    return '<option value="'+r.id+'"'+(pref.reqId===r.id?" selected":"")+">"+esc(r.no+" "+(r.dept||"")+" "+r.items.length+"项")+"</option>"}).join("")
  +'</select><button class="btn" data-act="stk2-po-req">带入申购单</button>'
  +'<button class="btn pri" data-act="po-row-add">添加原料</button>'
  +'<select id="po-tpl-pick" style="min-width:180px"><option value="">选择模板</option>'
  +S.stk2.poTpls.map(function(t){return '<option value="'+t.id+'">'+esc(t.name)+"</option>"}).join("")
  +'</select><button class="btn" data-act="stk2-po-tpl">套用模板</button></div>'
  +'<div id="poWrap"><div class="cc-row cc-head" style="grid-template-columns:minmax(140px,1.4fr) 110px 110px 90px 34px">'
  +"<span>原料</span><span>采购数量</span><span>单价（元）</span><span>小计</span><span></span></div>"
  +'<div id="poRows">'+((pref.items&&pref.items.length)
   ?pref.items.map(function(x){return poRowHtml(x)}).join("")
   :poRowHtml(pref.name
   ?{name:pref.name,price:pref.price,
     qty:Math.max(1,invSuggest(invByName(pref.name)||{warn:0,qty:0}))}:{}))+"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn" data-act="po-row-add">＋ 添加原料</button>'
  +'<span class="grow"></span><b id="po-total"></b></div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +(pref.editId
    ?'<button class="btn pri big" data-act="po-edit-save" data-id="'
     +pref.editId+'">保存修改</button>'
    :'<button class="btn pri big" data-act="po-save">新建采购</button>')
  +"</div>",true);
 var wrap=$("#poWrap");
 wrap.addEventListener("input",poRefresh);
 wrap.addEventListener("change",function(e){
  if(e.target.classList&&e.target.classList.contains("po-name")){
   var nm=e.target.value.replace(/（剩.*）$/,"");
   var inv=invByName(nm),row=e.target.closest(".po-item");
   if(inv&&row)row.querySelector(".po-price").value=inv.cost||0}
  poRefresh()});
 poRefresh()}
function poById(id){return S.purchaseOrders.filter(function(p){return p.id===id})[0]}
/* 退货口径统一：receivedQty 是退货后净实收数量，采购金额/应付只按净实收算一次；
   returnAmt/returnedQty 只记录已退多少供展示对账，绝不再从金额里二次扣减 */
function poAmount(p){
 return (p.items||[]).reduce(function(n,x){
  return n+(x.receivedQty!=null?x.receivedQty:x.qty)*(x.price||0)},0)}
function poReceiveModal(id){
 var p=poById(id);if(!p)return;
 ensureStockCfg();
 if(poInboundBlock(p)){toast(poInboundBlock(p));return}
 showModal("<h2>到货入库验收 · "+esc(p.no)+"</h2>"
  +'<p class="muted">'+esc(p.supplier)
  +" · 合格数量入库、拒收数量不入库不计应付；合格加拒收超订货剩余量自动封顶</p>"
  +'<div class="mp-form">'
  +'<label class="f"><span>验收人</span><input id="por-by" value="'
  +esc(loginPersonName()||"")+'" placeholder="谁验收填谁"></label>'
  +'<label class="f"><span>收货仓库</span><select id="por-wh">'
  +S.warehouses.map(function(w){return "<option>"+esc(w)+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="cc-row cc-head" style="grid-template-columns:minmax(110px,1.2fr) 100px 100px 100px 150px">'
  +"<span>原料</span><span>合格数量</span><span>拒收数量</span><span>单价（元）</span><span>订货/已到</span></div>"
  +p.items.map(function(x,idx){
    var left=r2(x.qty-(x.receivedQty||0));
    return '<div class="cc-row" style="grid-template-columns:minmax(110px,1.2fr) 100px 100px 100px 150px">'
     +"<b>"+esc(x.name)+"</b>"
     +'<input id="por-qty-'+idx+'" type="number" step="0.1" min="0" max="'+Math.max(0,left)+'" aria-label="合格数量" value="'+Math.max(0,left)+'">'
     +'<input id="por-rej-'+idx+'" type="number" step="0.1" min="0" max="'+Math.max(0,left)+'" aria-label="拒收数量" value="0">'
     +'<input id="por-price-'+idx+'" type="number" step="0.01" min="0" aria-label="到货单价" value="'+(x.price||0)+'">'
     +'<span class="muted">订 '+x.qty+esc(x.unit||"")+" · 已到 "+(x.receivedQty||0)
     +(x.rejectedQty?" · 已拒收 "+x.rejectedQty:"")
     +(left<=0?" · 已收满":" · 还差 "+left)+"</span></div>"}).join("")
  +'<label class="switch"><input type="checkbox" id="por-close"> 拒收部分不再补送，关闭剩余（不勾：供应商补送后还能继续验收）</label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="po-receive-do" data-id="'+p.id+'">确认验收入库</button></div>',true)}
/* 退货选验收批次：按该批原价冲应付；批次剩余=该批合格-该批已退，
   旧版未记批次的已退量按先入先出从最早批次扣，避免批次剩余虚高 */
function poReturnBatches(p,x){
 var list=[];
 (p.acceptances||[]).forEach(function(a,ai){
  (a.items||[]).forEach(function(it,ii){
   if(it.name===x.name&&(it.ok||0)>0)
    list.push({ai:ai,ii:ii,at:a.at||"",ok:it.ok||0,
     ret:it.ret||0,price:it.price||0})})});
 var attributed=list.reduce(function(n,b){return n+b.ret},0);
 var unattributed=Math.max(0,r2((x.returnedQty||0)-attributed));
 list.slice().reverse().forEach(function(b){
  var cut=Math.min(unattributed,Math.max(0,r2(b.ok-b.ret)));
  b.ret=r2(b.ret+cut);unattributed=r2(unattributed-cut)});
 list.forEach(function(b){b.remain=Math.max(0,r2(b.ok-b.ret))});
 return list.filter(function(b){return b.remain>0})}
function poReturnModal(id){
 var p=poById(id);if(!p)return;
 showModal("<h2>采购退货 · "+esc(p.no)+"</h2>"
  +'<p class="muted">'+esc(p.supplier)+" · 退多少填多少，库存和应付一起减；分批验收的选退哪一批，按那批原价冲应付</p>"
  +p.items.map(function(x,idx){
    var batches=poReturnBatches(p,x);
    var batchHtml=batches.length
     ?'<select id="prt-batch-'+idx+'" aria-label="退货批次">'
      +batches.map(function(b){
        return '<option value="'+b.ai+":"+b.ii+'">'
         +esc(b.at)+" 批次 · 单价 "+money(b.price)
         +" · 剩 "+b.remain+esc(x.unit||"")+"</option>"}).join("")
      +"</select>"
     :'<span class="muted">单价 '+money(x.price||0)+"</span>";
    return '<div class="cc-row" style="grid-template-columns:minmax(110px,1fr) 100px minmax(180px,1.4fr) 110px">'
     +"<b>"+esc(x.name)+"</b>"
     +'<input id="prt-qty-'+idx+'" type="number" step="0.1" min="0" aria-label="退货数量" value="0">'
     +batchHtml
     +'<span class="muted">已到 '+(x.receivedQty!=null?x.receivedQty:x.qty)
     +esc(x.unit||"")+"</span></div>"}).join("")
  +'<label class="f"><span>退货原因</span><select id="prt-note">'
  +"<option>质量不好</option><option>送错货</option><option>数量多送</option><option>临期/过期</option></select></label>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="po-return-do" data-id="'+p.id+'">确认退货</button></div>',true)}
function supplierModal(id){
 ensureStockCfg();
 var s=id?S.suppliers.filter(function(x){return x.id===id})[0]:null;
 showModal("<h2>"+(s?"编辑供应商":"新增供应商")+"</h2>"
  +'<div class="mp-form">'
  +'<label class="f"><span>供应商名</span><input id="sup-name" value="'+esc(s?s.name:"")+'"></label>'
  +'<label class="f"><span>联系人</span><input id="sup-contact" value="'+esc(s?s.contact||"":"")+'"></label>'
  +'<label class="f"><span>电话</span><input id="sup-phone" placeholder="手机号" value="'+esc(s?s.phone||"":"")+'"></label>'
  +'<label class="f"><span>地址</span><input id="sup-address" value="'+esc(s?s.address||"":"")+'"></label>'
  +'<label class="f"><span>供应品类</span><input id="sup-cats" value="'+esc(s?s.cats||"":"")+'"></label>'
  +'<label class="f"><span>资质（营业执照/食品证）</span><input id="sup-qual" value="'+esc(s?s.qual||"":"")+'" placeholder="证照号或已核验"></label>'
  +'<label class="f"><span>资质到期</span><input id="sup-qual-exp" type="date" value="'+esc(s?s.qualExpire||"":"")+'"></label>'
  +'<label class="f"><span>评价（1-5分）</span><input id="sup-score" type="number" min="1" max="5" step="0.5" value="'+esc(s&&s.score!=null?s.score:"")+'"></label>'
  +'<label class="f"><span>账期</span><select id="sup-terms">'
  +["现结","周结","月结15天","月结30天"].map(function(t){
    return "<option"+(s&&s.terms===t?" selected":"")+">"+t+"</option>"}).join("")
  +"</select></label></div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="supplier-save" data-id="'+(s?s.id:"")+'">保存供应商</button></div>',true)}
function stockAddModal(){
 ensureStockCfg();
 showModal("<h2>新增原料</h2>"
  +'<div class="mp-form">'
  +cat3FieldsHtml("st",{cat:"肉类"})
  +'<label class="f"><span>原料名</span><input id="st-name"></label>' 
  +'<label class="f"><span>规格</span><input id="st-spec" placeholder="如 500g/袋"></label>'
  +'<label class="f"><span>数量</span><input id="st-qty" type="number" step="0.1" value="10"></label>'
  +'<label class="f"><span>库存单位</span><input id="st-unit" placeholder="斤/个/瓶" value="斤"></label>'
  +'<label class="f"><span>采购单位</span><input id="st-buyunit" placeholder="箱/袋，不填同库存单位"></label>'
  +'<label class="f"><span>换算（1采购单位=几库存单位）</span><input id="st-buyrate" type="number" step="0.01" value="1"></label>'
  +'<label class="f"><span>预警线（安全库存）</span><input id="st-warn" type="number" step="0.1" value="5"></label>'
  +'<label class="f"><span>库存上限（超了提醒）</span><input id="st-max" type="number" step="0.1" value="0"></label>'
  +'<label class="f"><span>成本价（元/库存单位）</span><input id="st-cost" type="number" step="0.01" value="0"></label>'
  +'<label class="f"><span>条码</span><input id="st-barcode" placeholder="扫码或手填"></label>'
  +'<label class="f"><span>保质期（天）</span><input id="st-shelf" type="number" value="30"></label>'
  +'<label class="f"><span>供应商</span><select id="st-sup"><option value="">未设置</option>'
  +S.suppliers.map(function(s){return "<option>"+esc(s.name)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>到期日期</span><input id="st-expire" type="date" value="'+daysFromNow(30)+'"></label>'
  +'<label class="f"><span>所在仓库</span><select id="st-warehouse">'
  +S.warehouses.map(function(w){return "<option>"+esc(w)+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>存放位置 / 库位</span><input id="st-loc" placeholder="如 冷藏柜2层"></label>'
  +"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="stock-add">新增原料</button></div>',true);
 cat3Bind("st")}
function stockBatchesModal(id){
 ensureStockCfg();
 var i=invById(id);if(!i)return;
 if(ensureBatchIds(i))save();
 var bs=(i.batches||[]).slice().sort(function(a,b){
  return (a.expire||"9999")<(b.expire||"9999")?-1:1});
 showModal("<h2>批次效期 · "+esc(i.name)+"</h2>"
  +'<p class="muted">库存 '+i.qty+esc(i.unit)+" · 成本价 "+money(i.cost||0)
  +"/"+esc(i.unit)+" · 出库按"+esc(S.stockRules.costMode)+"扣批次</p>"
  +(function(){
     var used=S.stockLedger.filter(function(x){
      return x.name===i.name&&x.type==="售出扣减"}).slice(0,5);
     return used.length?'<p class="muted">最近售出扣减：'
      +used.map(function(x){return esc(x.note||x.time)}).join("；")
      +"</p>":""})()
  +(bs.length?bs.map(function(b){
    var ed=b.expire?Math.round((new Date(b.expire+"T00:00:00")
     -new Date(localToday()+"T00:00:00"))/86400000):999;
    return '<div class="mp-row"><div class="mp-main"><b>'+b.qty+esc(i.unit)
     +" · 进价 "+money(b.price||0)+"</b>"
     +'<div class="muted">入库 '+esc(b.inAt||"期初")
     +(b.wh?" · "+esc(b.wh):"")
     +(b.expire?" · 到期 "+b.expire+(ed<0?"（已过期）":ed<=S.stockRules.expireDays?"（剩"+ed+"天）":""):"")
     +"</div></div>"
     +(b.quarantine?'<span class="badge b-risk">待检</span>'
       :ed<0?'<span class="badge b-off">已过期</span>'
       :ed<=S.stockRules.expireDays?'<span class="badge b-busy">临期</span>'
       :'<span class="badge b-free">正常</span>')
     +(b.quarantine?'<button class="mini" data-act="batch-release" data-id="'
       +i.id+'" data-batch-id="'+esc(b.id||"")+'">待检合格</button>':"")
     +'<button class="mini red" data-act="batch-recall" data-id="'+i.id
     +'" data-batch-id="'+esc(b.id||"")
     +'">召回这批</button></div>'}).join("")
   :'<p class="muted">暂无批次</p>')
  +'<div class="foot"><button class="btn pri big" data-act="close">关闭</button></div>',true)}
/* ---------- 盘点：正式盘点单，方便优先 ----------
   默认明盘显示账面、扫码搜索定位、大输入框、未盘一键按账面、
   差异自动算、一步确认调整；盲盘/复盘/审核是可选开关不挡路。
   草稿自动保存可续盘，审核开时提交后才等审核确认调整库存。 */
var cntActiveId="",cntRecountOnly=false,cntRecQ="",cntRecStatus="全部",cntShowNew=false;
var CNT_REASONS=["损耗","报废","漏记","称量误差","其他"];
function cntSheetById(id){return (S.countSheets||[]).filter(function(x){return x.id===id})[0]}
function cntStatus(sh){return sh.status||"已确认"}
function cntItems(sh){
 if(Array.isArray(sh.items))return sh.items;
 return (sh.diffs||[]).map(function(x){return {invId:x.invId||"",name:x.name,
  cat1:x.cat1||"未分类",cat2:x.cat2||"",cat3:x.cat3||"",unit:x.unit,
  cost:x.cost||0,book:x.book,actual:x.actual,reason:x.reason||"",note:x.note||""}})}
function cntDiff(x){
 if(x.actual==null||x.actual==="")return null;
 return r3(x.actual-x.book)}
function cntSummary(sh){
 var items=cntItems(sh),o={scope:items.length,counted:0,uncounted:0,
  diffN:0,gainN:0,lossN:0,gainVal:0,lossVal:0,diffVal:0,bookVal:0};
 items.forEach(function(x){
  o.bookVal+=x.book*(x.cost||0);
  var d=cntDiff(x);
  if(d==null){o.uncounted++;return}
  o.counted++;
  if(d!==0){o.diffN++;var v=d*(x.cost||0);o.diffVal+=v;
   if(d>0){o.gainN++;o.gainVal+=v}else{o.lossN++;o.lossVal+=v}}});
 o.diffVal=r2(o.diffVal);o.gainVal=r2(o.gainVal);o.lossVal=r2(o.lossVal);
 o.bookVal=r2(o.bookVal);
 o.diffRate=o.bookVal?Math.round(o.diffVal/o.bookVal*1000)/10:0;
 return o}
function cntScopeLabel(sh){
 if(sh.scopeLabel)return sh.scopeLabel;
 return "全部原料"}
function cntActiveSheet(){
 var sh=cntActiveId?cntSheetById(cntActiveId):null;
 if(sh&&(cntStatus(sh)==="草稿"||cntStatus(sh)==="待审核"))return sh;
 sh=(S.countSheets||[]).filter(function(x){
  return cntStatus(x)==="草稿"||cntStatus(x)==="待审核"})[0]||null;
 cntActiveId=sh?sh.id:"";
 return sh}
function cntCreateSheet(o){
 ensureStockCfg();
 var list=S.inventory.filter(function(i){
  invCatMigrate(i);
  if(o.level==="一级分类")return i.cat1===o.c1;
  if(o.level==="二级分类")return i.cat1===o.c1&&i.cat2===o.c2;
  if(o.level==="三级分类")return i.cat1===o.c1&&i.cat2===o.c2&&i.cat3===o.c3;
  return true});
 var label=o.level==="全部原料"?"全部原料"
  :o.level==="一级分类"?o.c1
  :o.level==="二级分类"?o.c1+"/"+o.c2:o.c1+"/"+o.c2+"/"+o.c3;
 var base="PD"+localToday().replace(/-/g,""),n=(S.countSheets||[]).length+1,no;
 do{no=base+String(n).padStart(2,"0");n++}
 while((S.countSheets||[]).some(function(x){return x.no===no}));
 var sheet={id:uid("pd"),no:no,createdAt:localToday()+" "+nowT(),
  time:localToday()+" "+nowT(),status:"草稿",
  counter:o.counter||"",blind:!!o.blind,audit:!!o.audit,
  ledgerSeq:(S.stockLedgerSeq>0?S.stockLedgerSeq
   :(S.stockLedger||[]).length+(S.stockLedgerArchive||[]).length),
  ledgerSeqVer:2,
  scopeLevel:o.level,scopeLabel:label,scope:list.length,
  items:list.map(function(i){return {invId:i.id,name:i.name,
   cat1:i.cat1,cat2:i.cat2,cat3:i.cat3,unit:i.unit,cost:i.cost||0,
   book:i.qty,actual:null,reason:"",note:""}}),
  diffs:[],diffVal:0};
 S.countSheets.unshift(sheet);
 return sheet}
if(!window._stkScanBound){window._stkScanBound=1;
 document.addEventListener("keydown",function(e){
  if(e.key!=="Enter"||!e.target||e.isComposing)return;
  var act=e.target.id==="stk-scan"?"stk-scan-in"
   :e.target.id==="cnt-scan"?"cnt-scan":null;
  if(!act)return;
  e.preventDefault();
  var b=document.querySelector('[data-act="'+act+'"]');
  if(b)b.click()})}
function __fsc103805(__fsL103802){
if(__fsL103802.x.actual==null)return {__r:1,v:undefined};
__fsL103802.moved=(0);
__fsL103802._ledgers=(__fsL103802.__up.sh.ledgerSeqVer===2
   ?(S.stockLedger||[]).concat(S.stockLedgerArchive||[])
   :(S.stockLedger||[]));
}
function __fsc103806(__fsL103802){
__fsL103802._ledgers.forEach(function(l,li){
   /* 单调seq判期间: 流水封顶/归档后 length 不变, 不能靠长度增量数新增 */
   var after=__fsL103802.__up.sh.ledgerSeqVer===2
    ?(l._seq||0)>(__fsL103802.__up.sh.ledgerSeq||0)
    :__fsL103802.__up.sh.ledgerSeq!=null
    ?li<Math.max(0,(S.stockLedger||[]).length-__fsL103802.__up.sh.ledgerSeq)
    :String(l.time||"")>String(__fsL103802.__up.sh.createdAt||__fsL103802.__up.sh.time||"");
   if((l.invId?l.invId===__fsL103802.x.invId:l.name===__fsL103802.x.name)
    &&after&&l.type!=="盘点调整")__fsL103802.moved+=l.qty||0});
if(__fsL103802.moved)__fsL103802.x.book=r3(__fsL103802.x.book+__fsL103802.moved)
}
function __fsd103804(Lup,__this,__args,x){var __fsL103802={__up:Lup,__this:__this,__args:__args};__fsL103802.x=x;var __hs=[__fsc103805,__fsc103806];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103802);if(__o&&__o.__r)return __o.v}}
function __fsp103803(__fsL103802){return (function (x){return __fsd103804(__fsL103802,this,arguments,x)})}
function __fsc103807(__fsL103802){
if(__fsL103802.sh.status==="已确认")return {__r:1,v:(__fsL103802.sh)};
__fsL103802.diffs=([]);__fsL103802.diffVal=(0);
void((cntItems(__fsL103802.sh)).forEach(__fsp103803(__fsL103802)));
cntItems(__fsL103802.sh).forEach(function(x){
  var diff=cntDiff(x);if(diff==null)return;
  x.diff=diff;
  if(diff===0)return;
  __fsL103802.diffs.push({invId:x.invId,name:x.name,cat1:x.cat1,cat2:x.cat2,cat3:x.cat3,
   book:x.book,actual:x.actual,diff:diff,unit:x.unit,cost:x.cost||0,
   reason:x.reason||"",note:x.note||""});
  __fsL103802.diffVal+=diff*(x.cost||0);
  var inv=invById(x.invId);
  if(inv){
   if(diff>0)invAdd(inv,diff,x.cost||inv.cost||0,inv.expire);
   else invConsume(inv,-diff);
   stockLedgerAdd("盘点调整",inv,diff,
    __fsL103802.sh.no+" 实盘 "+x.actual+x.unit
    +(x.reason?" · "+x.reason:"")+(x.note?" · "+x.note:""),
    r2(diff*(x.cost||0)))}
  else x.missing=1});
__fsL103802.sh.diffs=__fsL103802.diffs;
__fsL103802.sh.diffVal=r2(__fsL103802.diffVal);
__fsL103802.sh.scope=cntItems(__fsL103802.sh).length;
__fsL103802.sh.status="已确认";
__fsL103802.sh.confirmedAt=localToday()+" "+nowT();
__fsL103802.sh.time=__fsL103802.sh.confirmedAt;
}
function __fsc103808(__fsL103802){
__fsL103802.sh.approver=__fsL103802.who||loginPersonName()||"";
log("盘点",__fsL103802.sh.no+" 差异 "+__fsL103802.diffs.length+" 项 金额 "+money(__fsL103802.diffVal));
return {__r:1,v:(__fsL103802.sh)};
}
function cntApplySheet(sh,who){var __fsL103802={__this:this,__args:arguments};__fsL103802.sh=sh;__fsL103802.who=who;var __hs=[__fsc103807,__fsc103808];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103802);if(__o&&__o.__r)return __o.v}}
function cntDiffText(x){
 var d=cntDiff(x);
 if(d==null)return '<span class="badge b-off">未盘</span>';
 if(d===0)return '<span class="muted">无差异</span>';
 var v=r2(d*(x.cost||0));
 var rate=x.book?Math.round(d/x.book*1000)/10:null;
 return '<span class="'+(d>0?"cnt-diff-gain":"cnt-diff-loss")+'">'
  +(d>0?"盘盈 +":"盘亏 ")+d+esc(x.unit)+" · "+money(v)
  +(rate!=null?" · "+(rate>0?"+":"")+rate+"%":"")+"</span>"}
function cntInput(idx,el){
 var sh=cntActiveSheet();if(!sh)return;
 var x=cntItems(sh)[idx];if(!x)return;
 var v=el.value.trim();
 x.actual=v===""?null:parseFloat(v);
 if(x.actual!=null&&isNaN(x.actual))x.actual=null;
 sh.updatedAt=localToday()+" "+nowT();
 var cell=document.getElementById("cnt-diff-"+idx);
 if(cell)cell.innerHTML=cntDiffText(x);
 var row=document.getElementById("cnt-row-"+idx);
 if(row)row.className=x.actual==null?"cnt-uncounted":"";
 cntRefreshSummary();save()}
function cntReason(idx,el){
 var sh=cntActiveSheet();if(!sh)return;
 var x=cntItems(sh)[idx];if(x){x.reason=el.value;save()}}
function cntNote(idx,el){
 var sh=cntActiveSheet();if(!sh)return;
 var x=cntItems(sh)[idx];if(x){x.note=el.value;save()}}
function cntRefreshSummary(){
 var sh=cntActiveSheet();if(!sh)return;
 var o=cntSummary(sh),box=document.getElementById("cntSummary");
 if(box)box.innerHTML=cntSummaryHtml(sh,o)}
function cntSummaryHtml(sh,o){
 o=o||cntSummary(sh);
 return '<div class="kpi">'
  +'<div class="card"><div class="l">应盘</div><div class="v">'+o.scope+' 项</div></div>'
  +'<div class="card"><div class="l">已盘</div><div class="v">'+o.counted+' 项</div></div>'
  +'<div class="card"><div class="l">未盘</div><div class="v">'+o.uncounted+' 项</div></div>'
  +'<div class="card"><div class="l">差异</div><div class="v">'+o.diffN+' 项</div></div>'
  +'<div class="card"><div class="l">盘盈</div><div class="v">'+o.gainN+' 项 · '+money(o.gainVal)+'</div></div>'
  +'<div class="card"><div class="l">盘亏</div><div class="v">'+o.lossN+' 项 · '+money(o.lossVal)+'</div></div>'
  +'<div class="card"><div class="l">净差异</div><div class="v">'+money(o.diffVal)
  +(o.bookVal?"（"+(o.diffRate>0?"+":"")+o.diffRate+"%）":"")+'</div></div></div>'}
function cntCycleDays(c){return {"每日":1,"每周":7,"每半月":15,"每月":30}[c]||7}
function cntDueInfo(){
 var last="";
 (S.countSheets||[]).forEach(function(sh){
  if(cntStatus(sh)!=="已确认")return;
  var d=String(sh.confirmedAt||sh.time||"").slice(0,10);
  if(d>last)last=d});
 var cycle=S.stockRules.countCycle||"每周";
 if(!last)return {last:"",due:"",overdue:true,cycle:cycle,
  text:"还没盘过点，该盘了"};
 var dueD=new Date(last+"T00:00:00");
 dueD.setDate(dueD.getDate()+cntCycleDays(cycle));
 var due=dueD.getFullYear()+"-"
  +String(dueD.getMonth()+1).padStart(2,"0")+"-"
  +String(dueD.getDate()).padStart(2,"0");
 var overdue=localToday()>=due;
 return {last:last,due:due,overdue:overdue,cycle:cycle,
  text:"上次盘点 "+last+" · 周期"+cycle+" · "
   +(overdue?"已到期（"+due+"），该盘了":"下次 "+due)}}
function cntScopeCat(){
 var c1=$("#cnt-c1"),c2=$("#cnt-c2"),c3=$("#cnt-c3");
 if(!c1||!c2||!c3)return;
 c2.innerHTML=stockCatOptions(2,c1.value,null,c2.value);
 c3.innerHTML=stockCatOptions(3,c1.value,c2.value,c3.value)}
function cntNewFormHtml(){
 var tree=stockCatTree(),c1=Object.keys(tree)[0]||"食材";
 var c2=Object.keys(tree[c1]||{})[0]||"";
 return '<div class="card" id="cntNew"><h3 style="margin:0 0 12px;font-size:19px">新建盘点单</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>盘点范围</span><select id="cnt-level">'
  +["全部原料","一级分类","二级分类","三级分类"].map(function(t){
    return "<option>"+t+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>一级分类</span><select id="cnt-c1" onchange="cntScopeCat()">'
  +stockCatOptions(1,null,null,c1)+"</select></label>"
  +'<label class="f"><span>二级分类</span><select id="cnt-c2" onchange="cntScopeCat()">'
  +stockCatOptions(2,c1,null,c2)+"</select></label>"
  +'<label class="f"><span>三级分类</span><select id="cnt-c3">'
  +stockCatOptions(3,c1,c2,"")+"</select></label>"
  +'<label class="f"><span>盘点人</span><input id="cnt-counter" value="'
  +esc(loginPersonName()||"")+'" placeholder="谁盘填谁"></label>'
  +'<label class="switch"><input type="checkbox" id="cnt-blind"> 盲盘（不显示账面数）</label>'
  +'<label class="switch"><input type="checkbox" id="cnt-audit"> 要审核（提交后审核确认才调整库存）</label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="cnt-create">新建并开始盘点</button>'
  +'<span class="muted">明盘 · 一步确认</span></div></div>'}
