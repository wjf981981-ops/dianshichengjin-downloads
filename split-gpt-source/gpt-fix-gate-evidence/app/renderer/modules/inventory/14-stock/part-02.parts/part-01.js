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
