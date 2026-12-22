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
function sbiParsePaste(){sbiSyncHead();
 var text=(sbi.paste||"").trim();
 if(!text){sbi.msg="先粘贴送货单";sbiRefreshSummary();return}
 var ok=0,bad=[];
 text.split(/\r?\n/).forEach(function(raw){
  var line=raw.trim();if(!line)return;
  if(/^(原料|名称|品名|商品)/.test(line)&&/数量/.test(line))return;
  var inv=null,rest=line;
  S.inventory.slice().sort(function(a,b){return b.name.length-a.name.length})
   .some(function(i){var key=i.barcode&&line.indexOf(i.barcode)===0?i.barcode
     :line.indexOf(i.name)===0?i.name:"";
    if(key){inv=i;rest=line.slice(key.length);return true}return false});
  if(!inv){var first=line.split(/[\t,，;；| ]+/)[0];
   inv=invByName(first)||S.inventory.filter(function(i){
    return i.barcode&&i.barcode===first})[0];
   if(inv)rest=line.slice(first.length)}
  if(!inv){bad.push(line);return}
  var date=(rest.match(/\d{4}[-/]\d{1,2}[-/]\d{1,2}/)||[])[0]||"";
  if(date)rest=rest.replace(date," ");
  var nums=(rest.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
  if(!nums.length||nums[0]<=0){bad.push(line);return}
  var unitToken=(rest.replace(/-?\d+(?:\.\d+)?/g," ")
    .split(/[\t,，;；|×xX* ]+/).filter(Boolean)[0]||"");
  var l=sbiLine(inv),qty=nums[0],price=nums.length>1?nums[1]:null;
  if(unitToken&&inv.buyUnit===unitToken&&inv.buyUnit!==inv.unit){
   l.unitMode="buy"}
  else if(unitToken&&unitToken!==inv.unit){
   var rate=unitRate(unitToken,inv.unit,inv);
   if(rate){qty=r3(qty*rate);if(price!=null)price=price/rate}
   l.unitMode="stock"}
  else l.unitMode="stock";
  if((parseFloat(l.qty)||0)>0&&l.unitMode==="stock")
   qty=r3(qty+sbiStockQty(inv,l));
  else if((parseFloat(l.qty)||0)>0)qty=r3(qty+(parseFloat(l.qty)||0));
  l.qty=qty;if(price!=null&&price>=0)l.price=r2(price);
  if(date)l.expire=date.replace(/\//g,"-")
   .replace(/-(\d)(?=-|$)/g,"-0$1");
  ok++});
 sbi.filter=ok?"filled":sbi.filter;
 sbi.msg="粘贴解析成功 "+ok+" 行"+(bad.length
  ?"；没认出 "+bad.length+" 行："+bad.slice(0,3).join(" / "):"");
 sbiOpen(true)}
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
