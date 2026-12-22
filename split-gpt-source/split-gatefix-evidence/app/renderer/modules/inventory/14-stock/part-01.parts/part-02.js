function invMoveWh(i,from,to,qty,opts){
 if(invWhQty(i,from)<qty-0.0001)return null;
 var mode=(S.stockRules&&S.stockRules.costMode)||"加权平均";
 var alloc=(opts&&Array.isArray(opts.alloc))?opts.alloc:null;
 var inFrom=function(b){return (b.wh||i.warehouse||"后厨仓")===from};
 var order=(i.batches||[]).filter(inFrom),amt=0,moved=[];
 function takeFrom(b,take){
  if(take<=0.0001)return;
  b.qty=r6(b.qty-take);amt+=take*(b.price||0);
  moved.push({qty:r6(take),price:b.price||0,expire:b.expire||"",
   inAt:b.inAt||localToday(),wh:to,origBatchId:b.id||"",
   quarantine:b.quarantine?true:undefined});
  if(alloc)alloc.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,price:b.price||0,
   expire:b.expire||"",inAt:b.inAt||"",wh:from,
   quarantine:!!b.quarantine,restored:0})}
 if(mode==="加权平均"||mode==="移动平均"){
  var whTot=order.reduce(function(n,b){return n+b.qty},0);
  if(whTot>0)order.forEach(function(b){
   takeFrom(b,b.qty*Math.min(qty,whTot)/whTot)})}
 else{
  if(mode==="后进先出")order=order.slice().reverse();
  else if(mode==="批次")order=order.slice().sort(function(a,b){
   return (a.expire||"9999")<(b.expire||"9999")?-1:1});
  var left=qty;
  order.forEach(function(b){if(left<=0.0001)return;
   var take=Math.min(b.qty,left);takeFrom(b,take);
   left=r3(left-take)})}
 moved.forEach(function(b){i.batches.push(b)});
 invSync(i);
 return r2(amt)}
/* 按 alloc 撤销移库: 只退当时移入的批次切片, 切片已被用掉则拒绝
   且不改库存(先全量预检再落账); opts.checkOnly 只预检不落账 */
function invUndoMoveWh(i,alloc,from,to,opts){
 if(!Array.isArray(alloc)||!alloc.length)return null;
 var plan=[],total=0,amt=0,ok=true;
 alloc.forEach(function(a){
  if(!ok)return;
  var left=r3((+a.qty||0)-(+a.restored||0));
  if(left<=0.0001)return;
  total=r3(total+left);
  var cands=(i.batches||[]).filter(function(b){
   return (b.wh||i.warehouse||"后厨仓")===from
    &&!!b.quarantine===!!a.quarantine
    &&Math.abs((b.price||0)-(+a.price||0))<0.0001
    &&(b.expire||"")===(a.expire||"")
    &&(a.batchId?b.origBatchId===a.batchId:!b.origBatchId)});
  cands.forEach(function(b){
   if(left<=0.0001)return;
   var take=Math.min(b.qty,left);
   plan.push({b:b,a:a,take:take});left=r3(left-take)});
  if(left>0.0001)ok=false});
 if(!ok||total<=0.0001)return null;
 plan.forEach(function(p){amt+=p.take*(+p.a.price||0)});
 if(opts&&opts.checkOnly)return r2(amt);
 plan.forEach(function(p){
  p.b.qty=r6(p.b.qty-p.take);
  p.a.restored=r3((+p.a.restored||0)+p.take);
  i.batches.push({qty:r6(p.take),price:+p.a.price||0,
   expire:p.a.expire||"",inAt:p.a.inAt||localToday(),wh:to,
   origBatchId:p.a.batchId||"",
   quarantine:p.a.quarantine?true:undefined})});
 invSync(i);
 return r2(amt)}
function invConsume(i,qty,skipSync,opts){
 if(!Array.isArray(i.batches))i.batches=[];
 var mode=(S.stockRules&&S.stockRules.costMode)||"加权平均";
 var amt=0,costNow=i.cost||0;
 /* T280 销售扣库禁耗过期批次：只扣未过期批，不足记欠量待补入库抵扣，
    过期批留待报损/召回；报损/出库等不带此标记仍可扣过期批 */
 var noExp=!!(opts&&opts.excludeExpired);
 var elig=i.batches.filter(function(b){
  return (opts&&opts.allowQuarantine||!b.quarantine)
   &&(!noExp||!b.expire||b.expire>=localToday())});
 var _alloc=(opts&&Array.isArray(opts.alloc))?opts.alloc:null;
 function _allocPush(b,take){
  if(_alloc&&take>0.0001)_alloc.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,price:b.price||0,
   expire:b.expire||"",inAt:b.inAt||"",wh:b.wh||i.warehouse||"后厨仓",
   restored:0})}
 if(mode==="加权平均"||mode==="移动平均"){
  var tot=elig.reduce(function(n,b){return n+b.qty},0);
  var avg=tot>0?elig.reduce(function(n,b){
   return n+b.qty*(b.price||0)},0)/tot:costNow;
  var takeAll=Math.min(qty,tot);amt=takeAll*avg;
  if(tot>0)elig.forEach(function(b){
   _allocPush(b,b.qty*takeAll/tot);
   b.qty=r6(b.qty*(tot-takeAll)/tot)});
  var leftW=r3(qty-takeAll);
  /* 超卖（负库存）部分也按当前成本计价，售出成本不因库存不足少记 */
  if(leftW>0){amt+=leftW*(avg||costNow);
   if(_alloc)_alloc.push({batchId:"",qty:leftW,price:avg||costNow,
    expire:"",inAt:"",wh:"待检仓",untraced:true,restored:0})}
  if(noExp&&leftW>0.0001)i._qtyDebt=r3((i._qtyDebt||0)+leftW);
  if(!skipSync){invSync(i);
   if(!noExp&&leftW>0.0001)i.qty=r3((i.qty||0)-leftW)}
  return amt}
 var order=elig.slice();
 if(mode==="后进先出")order.reverse();
 else if(mode==="批次")order.sort(function(a,b){
  return (a.expire||"9999")<(b.expire||"9999")?-1:1});
 /* 先进先出：按入库顺序（批次数组顺序） */
 var left=qty;
 order.forEach(function(b){if(left<=0.0001)return;
  var take=Math.min(b.qty,left);_allocPush(b,take);
  b.qty=r6(b.qty-take);
  left=r3(left-take);amt+=take*(b.price||0)});
 if(left>0){amt+=left*costNow;
  if(_alloc)_alloc.push({batchId:"",qty:left,price:costNow,
   expire:"",inAt:"",wh:"待检仓",untraced:true,restored:0})}
 if(noExp&&left>0.0001)i._qtyDebt=r3((i._qtyDebt||0)+left);
 if(!skipSync){invSync(i);
  if(!noExp&&left>0.0001)i.qty=r3((i.qty||0)-left)}
 return amt}
/* 只扣指定仓库的批次（门店调拨）：加权平均按全仓成本计价并保持单位成本不变，
   先进/后进/批次按该仓批次价计价 */
function invConsumeWh(i,wh,qty,opts){
 if(!Array.isArray(i.batches))i.batches=[];
 var mode=(S.stockRules&&S.stockRules.costMode)||"加权平均";
 var alloc=(opts&&Array.isArray(opts.alloc))?opts.alloc:null;
 /* 待检批次不可调出门店; 加权均价只算可售批次 */
 var elig=function(b){return !b.quarantine};
 var inWh=function(b){return elig(b)
  &&(b.wh||i.warehouse||"后厨仓")===wh};
 function allocPush(b,take,price){
  if(alloc&&take>0.0001)alloc.push({batchId:b.id||"",
   qty:Math.round(take*1000)/1000,price:price,
   expire:b.expire||"",inAt:b.inAt||"",wh:wh,restored:0})}
 function allocUntraced(left,price){
  if(alloc&&left>0.0001)alloc.push({batchId:"",
   qty:Math.round(left*1000)/1000,price:price,expire:"",inAt:"",
   wh:"待检仓",untraced:true,restored:0})}
 if(mode==="加权平均"||mode==="移动平均"){
  var tot=i.batches.filter(elig).reduce(function(n,b){
   return n+b.qty},0);
  var avg=tot>0?i.batches.filter(elig).reduce(function(n,b){
   return n+b.qty*(b.price||0)},0)/tot:(i.cost||0);
  var whTot=i.batches.filter(inWh).reduce(function(n,b){
   return n+b.qty},0);
  var takeAll=Math.min(qty,whTot),amt=qty*avg;
  if(whTot>0)i.batches.forEach(function(b){if(inWh(b)){
   var take=b.qty*takeAll/whTot;
   allocPush(b,take,Math.round(avg*10000)/10000);
   b.qty=r6(b.qty-take)}});
  invSync(i);
  var leftW=r3(qty-takeAll);
  if(leftW>0.0001){i.qty=r3((i.qty||0)-leftW);
   allocUntraced(leftW,avg)}
  /* 剩余可售批次重估到原加权成本：出库不改变单位成本 */
  var rem=i.batches.filter(elig);
  var remQty=rem.reduce(function(n,b){return n+b.qty},0);
  var remVal=rem.reduce(function(n,b){
   return n+b.qty*(b.price||0)},0);
  if(remQty>0&&remVal>0&&avg>0){
   var factor=(remQty*avg)/remVal;
   if(Math.abs(factor-1)>0.000001)rem.forEach(function(b){
    b.price=Math.round((b.price||0)*factor*10000)/10000});
   invSync(i)}
  return amt}
 var order=i.batches.filter(inWh);
 if(mode==="后进先出")order=order.slice().reverse();
 else if(mode==="批次")order=order.slice().sort(function(a,b){
  return (a.expire||"9999")<(b.expire||"9999")?-1:1});
 var left=qty,amt2=0,costNow=i.cost||0;
 order.forEach(function(b){if(left<=0.0001)return;
  var take=Math.min(b.qty,left);allocPush(b,take,b.price||0);
  b.qty=r6(b.qty-take);
  left=r3(left-take);amt2+=take*(b.price||0)});
 if(left>0){amt2+=left*costNow;allocUntraced(left,costNow)}
 invSync(i);
 if(left>0.0001)i.qty=r3((i.qty||0)-left);
 return amt2}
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
function sbiVisible(){var q=(sbi.q||"").trim().toLowerCase();
 if(sbiCatHome())return [];
 return S.inventory.filter(function(i){if(i.enabled===false)return false;
  var l=sbiLine(i);
  if(sbi.filter==="low"&&i.qty>i.warn)return false;
  if(sbi.filter==="filled"&&!((parseFloat(l.qty)||0)>0))return false;
  if(sbi.filter==="supplier"&&(!sbi.supplier||i.supplier!==sbi.supplier))return false;
  if(!q&&sbi.filter==="cat"){
   if(sbi.cat1&&(i.cat1||"未分类")!==sbi.cat1)return false;
   if(sbi.cat2&&(i.cat2||"")!==sbi.cat2)return false}
  if(q&&(i.name+" "+(i.supplier||"")+" "+(i.barcode||"")+" "
    +(i.cat1||"")+" "+(i.cat2||"")+" "+(i.cat3||""))
    .toLowerCase().indexOf(q)<0)return false;
  return true}).sort(function(a,b){
   var fa=(parseFloat(sbiLine(a).qty)||0)>0?0:1,
       fb=(parseFloat(sbiLine(b).qty)||0)>0?0:1;
   if(fa!==fb)return fa-fb;
   var la=a.qty<=a.warn?0:1,lb=b.qty<=b.warn?0:1;
   return la-lb})}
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
