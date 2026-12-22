function invUndoMoveWh(i,alloc,from,to,opts){var __fsL103753={__this:this,__args:arguments};__fsL103753.i=i;__fsL103753.alloc=alloc;__fsL103753.from=from;__fsL103753.to=to;__fsL103753.opts=opts;var __hs=[__fsc103759];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103753);if(__o&&__o.__r)return __o.v}}
function __fsc103761(__fsL103760){
__fsL103760._allocPush=function _allocPush(b,take){
  if(__fsL103760._alloc&&take>0.0001)__fsL103760._alloc.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,price:b.price||0,
   expire:b.expire||"",inAt:b.inAt||"",wh:b.wh||__fsL103760.i.warehouse||"后厨仓",
   restored:0})};
}
function __fsc103762(__fsL103760){
__fsL103760.tot=(__fsL103760.elig.reduce(function(n,b){return n+b.qty},0));
__fsL103760.avg=(__fsL103760.tot>0?__fsL103760.elig.reduce(function(n,b){
   return n+b.qty*(b.price||0)},0)/__fsL103760.tot:__fsL103760.costNow);
__fsL103760.takeAll=(Math.min(__fsL103760.qty,__fsL103760.tot));
__fsL103760.amt=__fsL103760.takeAll*__fsL103760.avg;
if(__fsL103760.tot>0)__fsL103760.elig.forEach(function(b){
   __fsL103760._allocPush(b,b.qty*__fsL103760.takeAll/__fsL103760.tot);
   b.qty=r6(b.qty*(__fsL103760.tot-__fsL103760.takeAll)/__fsL103760.tot)});
__fsL103760.leftW=(r3(__fsL103760.qty-__fsL103760.takeAll));
if(__fsL103760.leftW>0){__fsL103760.amt+=__fsL103760.leftW*(__fsL103760.avg||__fsL103760.costNow);
   if(__fsL103760._alloc)__fsL103760._alloc.push({batchId:"",qty:__fsL103760.leftW,price:__fsL103760.avg||__fsL103760.costNow,
    expire:"",inAt:"",wh:"待检仓",untraced:true,restored:0})}
if(__fsL103760.noExp&&__fsL103760.leftW>0.0001)__fsL103760.i._qtyDebt=r3((__fsL103760.i._qtyDebt||0)+__fsL103760.leftW);
}
function __fsc103763(__fsL103760){
if(!__fsL103760.skipSync){invSync(__fsL103760.i);
   if(!__fsL103760.noExp&&__fsL103760.leftW>0.0001)__fsL103760.i.qty=r3((__fsL103760.i.qty||0)-__fsL103760.leftW)}
return {__r:1,v:(__fsL103760.amt)};
}
function __fsc103765(__fsL103760){
if(!Array.isArray(__fsL103760.i.batches))__fsL103760.i.batches=[];
__fsL103760.mode=((S.stockRules&&S.stockRules.costMode)||"加权平均");
__fsL103760.amt=(0);__fsL103760.costNow=(__fsL103760.i.cost||0);
__fsL103760.noExp=(!!(__fsL103760.opts&&__fsL103760.opts.excludeExpired));
__fsL103760.elig=(__fsL103760.i.batches.filter(function(b){
  return (__fsL103760.opts&&__fsL103760.opts.allowQuarantine||!b.quarantine)
   &&(!__fsL103760.noExp||!b.expire||b.expire>=localToday())}));
__fsL103760._alloc=((__fsL103760.opts&&Array.isArray(__fsL103760.opts.alloc))?__fsL103760.opts.alloc:null);
}
function __fsc103766(__fsL103760){
if(__fsL103760.mode==="加权平均"||__fsL103760.mode==="移动平均"){var __fso103764=__fsc103762(__fsL103760);if(!__fso103764)__fso103764=__fsc103763(__fsL103760);if(__fso103764&&(__fso103764.__r||__fso103764.__b||__fso103764.__c))return __fso103764;}
__fsL103760.order=(__fsL103760.elig.slice());
if(__fsL103760.mode==="后进先出")__fsL103760.order.reverse();
 else if(__fsL103760.mode==="批次")__fsL103760.order.sort(function(a,b){
  return (a.expire||"9999")<(b.expire||"9999")?-1:1});
__fsL103760.left=(__fsL103760.qty);
}
function __fsc103767(__fsL103760){
__fsL103760.order.forEach(function(b){if(__fsL103760.left<=0.0001)return;
  var take=Math.min(b.qty,__fsL103760.left);__fsL103760._allocPush(b,take);
  b.qty=r6(b.qty-take);
  __fsL103760.left=r3(__fsL103760.left-take);__fsL103760.amt+=take*(b.price||0)});
if(__fsL103760.left>0){__fsL103760.amt+=__fsL103760.left*__fsL103760.costNow;
  if(__fsL103760._alloc)__fsL103760._alloc.push({batchId:"",qty:__fsL103760.left,price:__fsL103760.costNow,
   expire:"",inAt:"",wh:"待检仓",untraced:true,restored:0})}
if(__fsL103760.noExp&&__fsL103760.left>0.0001)__fsL103760.i._qtyDebt=r3((__fsL103760.i._qtyDebt||0)+__fsL103760.left);
if(!__fsL103760.skipSync){invSync(__fsL103760.i);
  if(!__fsL103760.noExp&&__fsL103760.left>0.0001)__fsL103760.i.qty=r3((__fsL103760.i.qty||0)-__fsL103760.left)}
return {__r:1,v:(__fsL103760.amt)};
}
function invConsume(i,qty,skipSync,opts){var __fsL103760={__this:this,__args:arguments};__fsL103760.i=i;__fsL103760.qty=qty;__fsL103760.skipSync=skipSync;__fsL103760.opts=opts;var __hs=[__fsc103761,__fsc103765,__fsc103766,__fsc103767];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103760);if(__o&&__o.__r)return __o.v}}
/* 只扣指定仓库的批次（门店调拨）：加权平均按全仓成本计价并保持单位成本不变，
   先进/后进/批次按该仓批次价计价 */
function __fsc103769(__fsL103768){
__fsL103768.allocPush=function allocPush(b,take,price){
  if(__fsL103768.alloc&&take>0.0001)__fsL103768.alloc.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,price:price,
   expire:b.expire||"",inAt:b.inAt||"",wh:__fsL103768.wh,restored:0})};
__fsL103768.allocUntraced=function allocUntraced(left,price){
  if(__fsL103768.alloc&&left>0.0001)__fsL103768.alloc.push({batchId:"",
   qty:Math.round(left*1000)/1000,price:price,expire:"",inAt:"",
   wh:"待检仓",untraced:true,restored:0})};
}
function __fsc103770(__fsL103768){
__fsL103768.tot=(__fsL103768.i.batches.filter(__fsL103768.elig).reduce(function(n,b){
   return n+b.qty},0));
__fsL103768.avg=(__fsL103768.tot>0?__fsL103768.i.batches.filter(__fsL103768.elig).reduce(function(n,b){
   return n+b.qty*(b.price||0)},0)/__fsL103768.tot:(__fsL103768.i.cost||0));
__fsL103768.whTot=(__fsL103768.i.batches.filter(__fsL103768.inWh).reduce(function(n,b){
   return n+b.qty},0));
__fsL103768.takeAll=(Math.min(__fsL103768.qty,__fsL103768.whTot));__fsL103768.amt=(__fsL103768.qty*__fsL103768.avg);
if(__fsL103768.whTot>0)__fsL103768.i.batches.forEach(function(b){if(__fsL103768.inWh(b)){
   var take=b.qty*__fsL103768.takeAll/__fsL103768.whTot;
   __fsL103768.allocPush(b,take,Math.round(__fsL103768.avg*10000)/10000);
   b.qty=r6(b.qty-take)}});
invSync(__fsL103768.i);
__fsL103768.leftW=(r3(__fsL103768.qty-__fsL103768.takeAll));
if(__fsL103768.leftW>0.0001){__fsL103768.i.qty=r3((__fsL103768.i.qty||0)-__fsL103768.leftW);
   __fsL103768.allocUntraced(__fsL103768.leftW,__fsL103768.avg)}
__fsL103768.rem=(__fsL103768.i.batches.filter(__fsL103768.elig));
__fsL103768.remQty=(__fsL103768.rem.reduce(function(n,b){return n+b.qty},0));
__fsL103768.remVal=(__fsL103768.rem.reduce(function(n,b){
   return n+b.qty*(b.price||0)},0));
if(__fsL103768.remQty>0&&__fsL103768.remVal>0&&__fsL103768.avg>0){
   __fsL103768.factor=((__fsL103768.remQty*__fsL103768.avg)/__fsL103768.remVal);
   if(Math.abs(__fsL103768.factor-1)>0.000001)__fsL103768.rem.forEach(function(b){
    b.price=Math.round((b.price||0)*__fsL103768.factor*10000)/10000});
   invSync(__fsL103768.i)}
return {__r:1,v:(__fsL103768.amt)};
}
function __fsc103772(__fsL103768){
if(!Array.isArray(__fsL103768.i.batches))__fsL103768.i.batches=[];
__fsL103768.mode=((S.stockRules&&S.stockRules.costMode)||"加权平均");
__fsL103768.alloc=((__fsL103768.opts&&Array.isArray(__fsL103768.opts.alloc))?__fsL103768.opts.alloc:null);
__fsL103768.elig=(function(b){return !b.quarantine});
__fsL103768.inWh=(function(b){return __fsL103768.elig(b)
  &&(b.wh||__fsL103768.i.warehouse||"后厨仓")===__fsL103768.wh});
}
function __fsc103773(__fsL103768){
if(__fsL103768.mode==="加权平均"||__fsL103768.mode==="移动平均"){var __fso103771=__fsc103770(__fsL103768);if(__fso103771&&(__fso103771.__r||__fso103771.__b||__fso103771.__c))return __fso103771;}
__fsL103768.order=(__fsL103768.i.batches.filter(__fsL103768.inWh));
if(__fsL103768.mode==="后进先出")__fsL103768.order=__fsL103768.order.slice().reverse();
 else if(__fsL103768.mode==="批次")__fsL103768.order=__fsL103768.order.slice().sort(function(a,b){
  return (a.expire||"9999")<(b.expire||"9999")?-1:1});
__fsL103768.left=(__fsL103768.qty);__fsL103768.amt2=(0);__fsL103768.costNow=(__fsL103768.i.cost||0);
}
function __fsc103774(__fsL103768){
__fsL103768.order.forEach(function(b){if(__fsL103768.left<=0.0001)return;
  var take=Math.min(b.qty,__fsL103768.left);__fsL103768.allocPush(b,take,b.price||0);
  b.qty=r6(b.qty-take);
  __fsL103768.left=r3(__fsL103768.left-take);__fsL103768.amt2+=take*(b.price||0)});
if(__fsL103768.left>0){__fsL103768.amt2+=__fsL103768.left*__fsL103768.costNow;__fsL103768.allocUntraced(__fsL103768.left,__fsL103768.costNow)}
invSync(__fsL103768.i);
if(__fsL103768.left>0.0001)__fsL103768.i.qty=r3((__fsL103768.i.qty||0)-__fsL103768.left);
return {__r:1,v:(__fsL103768.amt2)};
}
function invConsumeWh(i,wh,qty,opts){var __fsL103768={__this:this,__args:arguments};__fsL103768.i=i;__fsL103768.wh=wh;__fsL103768.qty=qty;__fsL103768.opts=opts;var __hs=[__fsc103769,__fsc103772,__fsc103773,__fsc103774];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103768);if(__o&&__o.__r)return __o.v}}
/* 回库按原批次分配恢复价/效期/仓; 无追溯部分进待检仓不可售 */
function invRestoreMove(inv,m,dq){
 if(!Array.isArray(inv.batches))inv.batches=[];
 var plan=restoreAllocPlan((m&&m.batchAlloc)||[],dq),amt=0;
 plan.parts.forEach(function(part){
  inv.batches.push({qty:part.qty,price:part.price,
   expire:part.expire,inAt:part.inAt||localToday(),
   wh:part.untraced?"待检仓":(part.wh||inv.warehouse||"后厨仓"),
   origBatchId:part.batchId||"",
   quarantine:(part.untraced||part.quarantine)?true:undefined});
  amt+=part.qty*part.price});
 if(plan.untraced>0){
  inv.batches.push({qty:plan.untraced,price:inv.cost||0,expire:"",
   inAt:localToday(),wh:"待检仓",quarantine:true});
  amt+=plan.untraced*(inv.cost||0)}
 invSync(inv);
 return{amt:Math.round(amt*100)/100,untraced:plan.untraced
  +plan.parts.filter(function(x){return x.untraced})
   .reduce(function(a,x){return a+x.qty},0)}}
function invDailyUse(i){
 var since=daysAgo(13),out=0;
 (S.stockLedger||[]).forEach(function(x){
  if(x.name!==i.name)return;
  if(String(x.time||"").slice(0,10)<since)return;
  if(x.type==="售出扣减"||x.type==="出库")out+=-x.qty});
 return out/14}
function invSuggest(i){
 var daily=invDailyUse(i);
 var need=Math.max(i.warn*2,Math.ceil(daily*7));
 return Math.max(0,Math.ceil(need-i.qty))}

/* ---------- 批量快速入库：正规入库单草稿 -> 整单校验 -> 一次过账 ----------
   一张单一个单号；流水逐行带同一单号。带入采购单时过账同步已收数量，
   数量封顶为订货剩余量，避免重复入库。草稿存 S.inboundDocs，关窗可续填。 */
var sbi=null;
function sbiNewNo(){ensureStockCfg();
 var base="RK"+localToday().replace(/-/g,""),n=(S.inboundDocs||[]).length+1,no;
 do{no=base+String(n).padStart(3,"0");n++}
 while((S.inboundDocs||[]).some(function(d){return d.no===no}));
 return no}
function sbiPeople(){var out=[],add=function(n){n=String(n||"").trim();
  if(n&&out.indexOf(n)<0)out.push(n)};
 add(typeof loginPersonName==="function"?loginPersonName():"");
 (S.staff||S.employees||[]).forEach(function(m){add(m&&m.name)});return out}
function sbiBlank(){return {id:"",no:sbiNewNo(),type:"采购入库",supplier:"",
 warehouse:(S.warehouses||["后厨仓"])[0]||"后厨仓",
 by:sbiPeople()[0]||"",sourcePoId:"",filter:"cat",cat1:"",cat2:"",q:"",paste:"",msg:"",lines:{}}}
function sbiLine(i){if(!sbi.lines[i.id])sbi.lines[i.id]={
  qty:"",price:i.cost||0,expire:i.shelfDays?daysFromNow(i.shelfDays):daysFromNow(30),
  unitMode:"stock"};return sbi.lines[i.id]}
function sbiRate(i,l){return l.unitMode==="buy"?(i.buyRate||1):1}
function sbiStockQty(i,l){return r3((parseFloat(l.qty)||0)*sbiRate(i,l))}
function sbiStockPrice(i,l){var p=parseFloat(l.price);
 if(isNaN(p))p=i.cost||0;return Math.round(p/sbiRate(i,l)*10000)/10000}
function sbiFilled(){return S.inventory.filter(function(i){
 if(i.enabled===false)return false;
 var l=sbi.lines[i.id];return l&&(parseFloat(l.qty)||0)>0})}
function sbiTotals(){var rows=sbiFilled(),amt=0,qty=0;
 rows.forEach(function(i){var l=sbi.lines[i.id];
  qty+=sbiStockQty(i,l);amt+=(parseFloat(l.qty)||0)*(parseFloat(l.price)||0)});
 return {n:rows.length,qty:r3(qty),amt:r2(amt)}}
function sbiSyncHead(){if(!sbi)return;
 var g=function(id){var e=document.getElementById(id);return e?e.value:null};
 if(g("sbi-type")!=null)sbi.type=g("sbi-type");
 if(g("sbi-supplier")!=null)sbi.supplier=g("sbi-supplier");
 if(g("sbi-warehouse")!=null)sbi.warehouse=g("sbi-warehouse");
 if(g("sbi-by")!=null)sbi.by=g("sbi-by");
 if(g("sbi-source")!=null)sbi.sourcePoId=g("sbi-source");
 if(g("sbi-paste")!=null)sbi.paste=g("sbi-paste")}
function sbiCatHome(){return sbi.filter==="cat"&&!sbi.cat1
 &&!(sbi.q||"").trim()}
function __fsc103779(__fsL103775){
if(__fsL103775.i.enabled===false)return {__r:1,v:(false)};
__fsL103775.l=(sbiLine(__fsL103775.i));
if(sbi.filter==="low"&&__fsL103775.i.qty>__fsL103775.i.warn)return {__r:1,v:(false)};
if(sbi.filter==="filled"&&!((parseFloat(__fsL103775.l.qty)||0)>0))return {__r:1,v:(false)};
if(sbi.filter==="supplier"&&(!sbi.supplier||__fsL103775.i.supplier!==sbi.supplier))return {__r:1,v:(false)};
}
function __fsc103780(__fsL103775){
if(!__fsL103775.__up.q&&sbi.filter==="cat"){
   if(sbi.cat1&&(__fsL103775.i.cat1||"未分类")!==sbi.cat1)return {__r:1,v:(false)};
   if(sbi.cat2&&(__fsL103775.i.cat2||"")!==sbi.cat2)return {__r:1,v:(false)};}
}
function __fsc103781(__fsL103775){
if(__fsL103775.__up.q&&(__fsL103775.i.name+" "+(__fsL103775.i.supplier||"")+" "+(__fsL103775.i.barcode||"")+" "
    +(__fsL103775.i.cat1||"")+" "+(__fsL103775.i.cat2||"")+" "+(__fsL103775.i.cat3||""))
    .toLowerCase().indexOf(__fsL103775.__up.q)<0)return {__r:1,v:(false)};
return {__r:1,v:(true)};
}
function __fsd103778(Lup,__this,__args,i){var __fsL103775={__up:Lup,__this:__this,__args:__args};__fsL103775.i=i;var __hs=[__fsc103779,__fsc103780,__fsc103781];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103775);if(__o&&__o.__r)return __o.v}}
function __fsp103777(__fsL103775){return (function (i){return __fsd103778(__fsL103775,this,arguments,i)})}
function __fsp103776(__fsL103775){return ((S.inventory).filter(__fsp103777(__fsL103775)))}
function __fsp103782(__fsL103775){return (function(a,b){
   var fa=(parseFloat(sbiLine(a).qty)||0)>0?0:1,
       fb=(parseFloat(sbiLine(b).qty)||0)>0?0:1;
   if(fa!==fb)return fa-fb;
   var la=a.qty<=a.warn?0:1,lb=b.qty<=b.warn?0:1;
   return la-lb})}
function __fsc103783(__fsL103775){
__fsL103775.q=((sbi.q||"").trim().toLowerCase());
if(sbiCatHome())return {__r:1,v:([])};
return {__r:1,v:(__fsp103776(__fsL103775).sort(__fsp103782(__fsL103775)))};
}
function sbiVisible(){var __fsL103775={__this:this,__args:arguments};var __hs=[__fsc103783];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103775);if(__o&&__o.__r)return __o.v}}
function sbiCatTilesHtml(){
 var groups={};var _tree=stockCatTree();
 Object.keys(_tree).forEach(function(c1){groups[c1]={};
  Object.keys(_tree[c1]).forEach(function(c2){
   groups[c1][c2]={n:0,low:0,filled:0}})})
 S.inventory.forEach(function(i){var c1=i.cat1||"未分类",c2=i.cat2||"其他";
  if(!groups[c1])groups[c1]={};
  if(!groups[c1][c2])groups[c1][c2]={n:0,low:0,filled:0};
  var g=groups[c1][c2];g.n++;
  if(i.qty<=i.warn)g.low++;
  var l=sbi.lines[i.id];if(l&&(parseFloat(l.qty)||0)>0)g.filled++});
 var h="";
 Object.keys(groups).forEach(function(c1){
  h+='<div style="padding:10px 2px 2px"><b style="font-size:17px">'
   +esc(c1)+'</b></div><div class="sbi-cat-tiles">'
   +Object.keys(groups[c1]).map(function(c2){var g=groups[c1][c2];
     return '<button type="button" class="sbi-cat-tile" data-c1="'+esc(c1)
      +'" data-c2="'+esc(c2)+'" onclick="sbiSetCat(this.dataset.c1,this.dataset.c2)">'
      +"<b>"+esc(c2)+"</b><div class=\"muted\" style=\"margin-top:5px\">"
      +g.n+" 种"+(g.low?" · 低库存 "+g.low:"")
      +(g.filled?" · 已填 "+g.filled:"")+"</div></button>"}).join("")
   +"</div>"});
 return h||'<p class="muted">暂无原料</p>'}
function sbiRowsHtml(){
 if(sbiCatHome())return sbiCatTilesHtml();
 var rows=sbiVisible();
 if(!rows.length)return '<p class="muted">没有符合的原料</p>';
 return rows.map(function(i){var l=sbiLine(i),filled=(parseFloat(l.qty)||0)>0;
  var unitHtml=(i.buyUnit&&i.buyUnit!==i.unit&&(i.buyRate||1)!==1)
   ?'<select aria-label="入库单位" onchange="sbiUnitChange(this)" data-id="'+esc(i.id)+'">'
    +'<option value="stock"'+(l.unitMode==="stock"?" selected":"")+">"+esc(i.unit)+"</option>"
    +'<option value="buy"'+(l.unitMode==="buy"?" selected":"")+">"+esc(i.buyUnit)
    +"（1"+esc(i.buyUnit)+"="+i.buyRate+esc(i.unit)+"）</option></select>"
   :"<span>"+esc(i.unit)+"</span>";
  return '<div class="sbi-row'+(filled?" filled":"")+'" data-row="'+i.id+'">'
   +'<div class="sbi-name"><b>'+esc(i.name)+'</b><div class="muted">现存 '
   +i.qty+esc(i.unit)+" · "+esc(i.supplier||"未设供应商")
   +(i.qty<=i.warn?' · <b style="color:#c93b32">低库存</b>':"")+"</div></div>"
   +'<input class="sbi-qty" data-id="'+esc(i.id)+'" type="number" step="any" min="0" '
   +'placeholder="入库数量" aria-label="'+esc(i.name)+'入库数量" value="'+esc(l.qty)+'" '
   +'oninput="sbiLineInput(this)" onkeydown="sbiQtyKey(event,this)">'
   +"<div>"+unitHtml+"</div>"
   +'<input data-id="'+esc(i.id)+'" data-field="price" type="number" step="any" min="0" '
   +'placeholder="单价" aria-label="'+esc(i.name)+'单价" value="'+esc(l.price)+'" '
   +'oninput="sbiLineInput(this)">'
   +'<input data-id="'+esc(i.id)+'" data-field="expire" type="date" aria-label="'
   +esc(i.name)+'到期日期" value="'+esc(l.expire||"")+'" onchange="sbiLineInput(this)">'
   +'<div class="sbi-quick"><button type="button" class="mini" onclick="sbiAddQty(\''
   +escJs(i.id)+'\',1)">+1</button><button type="button" class="mini" onclick="sbiAddQty(\''
   +escJs(i.id)+'\',5)">+5</button><button type="button" class="mini" onclick="sbiAddQty(\''
   +escJs(i.id)+'\',10)">+10</button></div></div>'}).join("")}
function sbiSummaryHtml(){var t=sbiTotals();
 return "<span>已填 <b>"+t.n+"</b> 种</span><span>合计金额 <b>"+money(t.amt)
  +"</b></span>"+(sbi.msg?'<span style="color:#c93b32">'+esc(sbi.msg)+"</span>":"")}
function sbiRefreshList(){var e=document.getElementById("sbi-list");
 if(e)e.innerHTML=sbiRowsHtml();sbiRefreshSummary()}
function sbiRefreshSummary(){var e=document.getElementById("sbi-sum");
 if(e)e.innerHTML=sbiSummaryHtml()}
function sbiLineInput(el){var i=invById(el.getAttribute("data-id"));if(!i)return;
 var l=sbiLine(i),f=el.getAttribute("data-field")||"qty";l[f]=el.value;
 var row=el.closest(".sbi-row");
 if(row)row.classList.toggle("filled",(parseFloat(l.qty)||0)>0);
 sbi.msg="";sbiRefreshSummary()}
function sbiQtyKey(e,el){if(e.key!=="Enter"||e.isComposing)return;
 e.preventDefault();
 if(e.ctrlKey||e.metaKey){sbiPost();return}
 var inputs=[].slice.call(document.querySelectorAll(".sbi-qty")),
  idx=inputs.indexOf(el),next=inputs[idx+1];
 if(next){next.focus();next.select()}}
function sbiAddQty(id,n){var i=invById(id);if(!i)return;var l=sbiLine(i);
 l.qty=r3((parseFloat(l.qty)||0)+n);
 var el=document.querySelector('.sbi-qty[data-id="'+id+'"]');
 if(el){el.value=l.qty;var row=el.closest(".sbi-row");
  if(row)row.classList.add("filled")}
 sbi.msg="";sbiRefreshSummary()}
function sbiUnitChange(el){var i=invById(el.getAttribute("data-id"));if(!i)return;
 var l=sbiLine(i),rate=i.buyRate||1;
 if(el.value!==l.unitMode){
  if(el.value==="buy"){if(l.qty!=="")l.qty=r3((parseFloat(l.qty)||0)/rate);
   l.price=r2((parseFloat(l.price)||0)*rate)}
  else{if(l.qty!=="")l.qty=r3((parseFloat(l.qty)||0)*rate);
   l.price=Math.round((parseFloat(l.price)||0)/rate*10000)/10000}
  l.unitMode=el.value}
 sbiRefreshList()}
function sbiSetFilter(f){sbiSyncHead();sbi.filter=f;
 if(f!=="cat"){sbi.cat1="";sbi.cat2=""}sbiOpen(true)}
function sbiSetCat(c1,c2){sbiSyncHead();sbi.filter="cat";
 sbi.cat1=c1||"";sbi.cat2=c2||"";sbiOpen(true)}
function sbiLastQty(i){var found=null;
 (S.stockLedger||[]).some(function(x){
  if((x.invId?x.invId===i.id:x.name===i.name)
   &&(x.type==="入库"||x.type==="采购入库")&&x.qty>0){found=x.qty;return true}
  return false});return found}
function sbiQuick(kind){sbiSyncHead();var n=0;
 if(kind==="clear"){Object.keys(sbi.lines).forEach(function(id){
   sbi.lines[id].qty=""});sbi.sourcePoId="";sbi.msg="数量已清空";sbiOpen(true);return}
 S.inventory.forEach(function(i){var l=sbiLine(i),q=null;
  if(kind==="suggest"&&i.qty<=i.warn)q=Math.max(1,invSuggest(i));
  else if(kind==="last")q=sbiLastQty(i);
  else if(kind==="supplier"&&sbi.supplier&&i.supplier===sbi.supplier)
   q=sbiLastQty(i)||(i.qty<=i.warn?Math.max(1,invSuggest(i)):null);
  if(q!=null&&q>0){l.qty=q;l.unitMode="stock";
   if(!(parseFloat(l.price)>0))l.price=i.cost||0;n++}});
 sbi.filter=n?"filled":"cat";
 sbi.msg=n?"已带入 "+n+" 种，只改数量就能整单入库":"没有可带入的数量";
 sbiOpen(true)}
function sbiSourceChange(el){sbiSyncHead();var po=poById(el.value);
 if(!po){sbi.msg="";sbiRefreshSummary();return}
 if(poInboundBlock(po)){sbi.sourcePoId="";sbi.msg=poInboundBlock(po);
  sbiOpen(true);return}
 sbi.supplier=po.supplier;sbi.type="采购入库";var n=0,missing=[];
 (po.items||[]).forEach(function(x){var i=invByName(x.name);
  var left=r3(Math.max(0,(x.qty||0)-(x.receivedQty||0)));
  if(!i){missing.push(x.name);return}
  if(left>0){var l=sbiLine(i);l.qty=left;l.unitMode="stock";
   l.price=x.price||i.cost||0;
   l.expire=i.shelfDays?daysFromNow(i.shelfDays):l.expire;n++}});
 sbi.filter="filled";
 sbi.msg="已带入采购单 "+po.no+" 剩余 "+n+" 种"
  +(missing.length?"；原料不存在："+missing.join("、"):"");
 sbiOpen(true)}
function __fsc103787(__fsL103784){
__fsL103784.line=(__fsL103784.raw.trim());
if(!__fsL103784.line)return {__r:1,v:undefined};
if(/^(原料|名称|品名|商品)/.test(__fsL103784.line)&&/数量/.test(__fsL103784.line))return {__r:1,v:undefined};
__fsL103784.inv=(null);__fsL103784.rest=(__fsL103784.line);
S.inventory.slice().sort(function(a,b){return b.name.length-a.name.length})
   .some(function(i){var key=i.barcode&&__fsL103784.line.indexOf(i.barcode)===0?i.barcode
     :__fsL103784.line.indexOf(i.name)===0?i.name:"";
    if(key){__fsL103784.inv=i;__fsL103784.rest=__fsL103784.line.slice(key.length);return true}return false});
if(!__fsL103784.inv){__fsL103784.first=(__fsL103784.line.split(/[\t,，;；| ]+/)[0]);
   __fsL103784.inv=invByName(__fsL103784.first)||S.inventory.filter(function(i){
    return i.barcode&&i.barcode===__fsL103784.first})[0];
   if(__fsL103784.inv)__fsL103784.rest=__fsL103784.line.slice(__fsL103784.first.length)}
if(!__fsL103784.inv){__fsL103784.__up.bad.push(__fsL103784.line);return {__r:1,v:undefined};}
__fsL103784.date=((__fsL103784.rest.match(/\d{4}[-/]\d{1,2}[-/]\d{1,2}/)||[])[0]||"");
}
function __fsc103788(__fsL103784){
if(__fsL103784.date)__fsL103784.rest=__fsL103784.rest.replace(__fsL103784.date," ");
__fsL103784.nums=((__fsL103784.rest.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number));
if(!__fsL103784.nums.length||__fsL103784.nums[0]<=0){__fsL103784.__up.bad.push(__fsL103784.line);return {__r:1,v:undefined};}
__fsL103784.unitToken=(__fsL103784.rest.replace(/-?\d+(?:\.\d+)?/g," ")
    .split(/[\t,，;；|×xX* ]+/).filter(Boolean)[0]||"");
__fsL103784.l=(sbiLine(__fsL103784.inv));__fsL103784.qty=(__fsL103784.nums[0]);__fsL103784.price=(__fsL103784.nums.length>1?__fsL103784.nums[1]:null);
if(__fsL103784.unitToken&&__fsL103784.inv.buyUnit===__fsL103784.unitToken&&__fsL103784.inv.buyUnit!==__fsL103784.inv.unit){
   __fsL103784.l.unitMode="buy"}
  else if(__fsL103784.unitToken&&__fsL103784.unitToken!==__fsL103784.inv.unit){
   __fsL103784.rate=(unitRate(__fsL103784.unitToken,__fsL103784.inv.unit,__fsL103784.inv));
   if(__fsL103784.rate){__fsL103784.qty=r3(__fsL103784.qty*__fsL103784.rate);if(__fsL103784.price!=null)__fsL103784.price=__fsL103784.price/__fsL103784.rate}
   __fsL103784.l.unitMode="stock"}
  else __fsL103784.l.unitMode="stock";
}
function __fsc103789(__fsL103784){
if((parseFloat(__fsL103784.l.qty)||0)>0&&__fsL103784.l.unitMode==="stock")
   __fsL103784.qty=r3(__fsL103784.qty+sbiStockQty(__fsL103784.inv,__fsL103784.l));
  else if((parseFloat(__fsL103784.l.qty)||0)>0)__fsL103784.qty=r3(__fsL103784.qty+(parseFloat(__fsL103784.l.qty)||0));
__fsL103784.l.qty=__fsL103784.qty;
if(__fsL103784.price!=null&&__fsL103784.price>=0)__fsL103784.l.price=r2(__fsL103784.price);
if(__fsL103784.date)__fsL103784.l.expire=__fsL103784.date.replace(/\//g,"-")
   .replace(/-(\d)(?=-|$)/g,"-0$1");
__fsL103784.__up.ok++
}
function __fsd103786(Lup,__this,__args,raw){var __fsL103784={__up:Lup,__this:__this,__args:__args};__fsL103784.raw=raw;var __hs=[__fsc103787,__fsc103788,__fsc103789];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103784);if(__o&&__o.__r)return __o.v}}
function __fsp103785(__fsL103784){return (function (raw){return __fsd103786(__fsL103784,this,arguments,raw)})}
function __fsc103790(__fsL103784){
sbiSyncHead();
__fsL103784.text=((sbi.paste||"").trim());
if(!__fsL103784.text){sbi.msg="先粘贴送货单";sbiRefreshSummary();return {__r:1,v:undefined};}
__fsL103784.ok=(0);__fsL103784.bad=([]);
void((__fsL103784.text.split(/\r?\n/)).forEach(__fsp103785(__fsL103784)));
sbi.filter=__fsL103784.ok?"filled":sbi.filter;
sbi.msg="粘贴解析成功 "+__fsL103784.ok+" 行"+(__fsL103784.bad.length
  ?"；没认出 "+__fsL103784.bad.length+" 行："+__fsL103784.bad.slice(0,3).join(" / "):"");
sbiOpen(true)
}
function sbiParsePaste(){var __fsL103784={__this:this,__args:arguments};var __hs=[__fsc103790];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103784);if(__o&&__o.__r)return __o.v}}
function sbiDocLines(){return sbiFilled().map(function(i){var l=sbi.lines[i.id];
 return {invId:i.id,name:i.name,qty:parseFloat(l.qty)||0,
  unit:l.unitMode==="buy"?i.buyUnit:i.unit,stockQty:sbiStockQty(i,l),
  stockUnit:i.unit,price:parseFloat(l.price)||0,
  stockPrice:sbiStockPrice(i,l),amount:r2((parseFloat(l.qty)||0)
   *(parseFloat(l.price)||0)),expire:l.expire||""}})}
function sbiSaveDraft(silent){sbiSyncHead();ensureStockCfg();
 var doc={id:sbi.id||uid("rk"),no:sbi.no,status:"草稿",type:sbi.type,
  supplier:sbi.supplier,warehouse:sbi.warehouse,by:sbi.by,
  sourcePoId:sbi.sourcePoId,lines:sbiDocLines(),
  draftLines:JSON.parse(JSON.stringify(sbi.lines)),
  total:sbiTotals().amt,updatedAt:localToday()+" "+nowT()};
 var idx=S.inboundDocs.findIndex(function(d){return d.id===doc.id});
 if(idx>=0)S.inboundDocs[idx]=doc;else S.inboundDocs.unshift(doc);
 sbi.id=doc.id;save();
 if(!silent)toast("入库单草稿 "+doc.no+" 已保存，关掉回来能接着填");
 return doc}
function sbiLoadDoc(doc){sbi=sbiBlank();sbi.id=doc.id;sbi.no=doc.no;
 sbi.type=doc.type||"采购入库";sbi.supplier=doc.supplier||"";
 sbi.warehouse=doc.warehouse||sbi.warehouse;sbi.by=doc.by||sbi.by;
 sbi.sourcePoId=doc.sourcePoId||"";
 sbi.lines=JSON.parse(JSON.stringify(doc.draftLines||{}));
 if(!Object.keys(sbi.lines).length)(doc.lines||[]).forEach(function(x){
  var i=invById(x.invId)||invByName(x.name);if(!i)return;
  sbi.lines[i.id]={qty:x.qty,price:x.price,expire:x.expire||"",
   unitMode:x.unit===i.buyUnit&&i.buyUnit!==i.unit?"buy":"stock"}});
 sbi.filter=sbiFilled().length?"filled":"cat"}
