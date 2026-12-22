function stk2Act(act,el,id){
 ensureStockCfg();var z=stk2Ensure();var v=el.getAttribute("data-v")||"";
 if(["stk2-doc-save","stk2-doc-del","stk2-multi-save","stk2-spot-save",
  "stk2-sale-import","stk2-qc-save","stk2-acct-save"].indexOf(act)>=0
  &&stockLockedBlock())return;
 function val(sel){var e=$(sel);return e?e.value.trim():""}
 function num(sel){return parseFloat(val(sel))||0}
 if(act==="stk2-row-add"){
  var rows=el.closest(".card").querySelector(".stk2-rows");
  rows.insertAdjacentHTML("beforeend",stk2RowHtml({}));return}
 if(act==="stk2-row-del"){el.closest(".stk2-row").remove();return}
 if(act==="stk2-doc-save"){
  var items=stk2ReadRows(el.closest(".card"));
  if(!items.length){toast("填原料和数量");return}
  var doc=stk2ApplyDoc(v,items,val("#s2-extra"),val("#s2-note"),num("#s2-tax"));
  window._stk2Pref=null;save();render();
  toast(doc.name+"已过账 "+doc.no+" "+money(doc.total));return}
 if(act==="stk2-doc-del"){
  var d=z.docs.filter(function(x){return x.id===id})[0];if(!d)return;
  var _mvBad=d.items.some(function(x){
   if(d.dir!==0||!x.batchAlloc||!x.fromWh)return false;
   var inv0=invByName(x.name);
   return !inv0||invUndoMoveWh(inv0,x.batchAlloc,
    x.toWh||d.extra,x.fromWh,{checkOnly:true})==null});
  if(_mvBad){toast("移入批次已被用掉，这张移库单删不了");return}
  d.items.forEach(function(x){var inv=invByName(x.name);if(!inv)return;
   if(d.dir>0)invConsume(inv,x.qty);
   else if(d.dir<0)invAdd(inv,x.qty,x.price>0?x.price:(inv.cost||0),inv.expire);
   else if(x.batchAlloc&&x.fromWh)
    invUndoMoveWh(inv,x.batchAlloc,x.toWh||d.extra,x.fromWh);
   stockLedgerAdd(d.name+"删除回滚",inv,-d.dir*x.qty,d.no,
    -d.dir*x.qty*x.price,{no:d.no,docId:d.id})});
  z.docs=z.docs.filter(function(x){return x.id!==id});
  z.deletedDocs.unshift({no:d.no,name:d.name,time:localToday()+" "+nowT(),
   total:d.total,by:loginPersonName()||""});
  save();render();toast("已删除回滚 "+d.no);return}
 if(act==="stk2-req-save"){
  var items2=stk2ReadRows(el.closest(".card"));
  if(!items2.length){toast("填申购原料和数量");return}
  z.reqs.unshift({id:uid("rq"),
   no:"SG"+localToday().replace(/-/g,"")+String(z.reqs.length+1).padStart(3,"0"),
   dept:val("#s2-req-dept"),date:val("#s2-req-date"),
   note:val("#s2-req-note"),items:items2,status:"待采购",
   time:localToday()+" "+nowT()});
  window._stk2Pref=null;save();stockTab="req-hist";render();
  toast("申购单已保存");return}
 if(act==="stk2-req-del"){z.reqs=z.reqs.filter(function(x){return x.id!==id});
  save();render();toast("申购单已删除");return}
 if(act==="stk2-req-to-po"){
  var r=z.reqs.filter(function(x){return x.id===id})[0];if(!r)return;
  poModal({items:r.items,reqId:r.id,arrive:r.date});return}
 if(act==="stk2-po-req"){
  var rid=val("#po-req-pick");
  var r2=z.reqs.filter(function(x){return x.id===rid})[0];
  if(!r2){toast("先选择申购单");return}
  closeModal();poModal({items:r2.items,reqId:r2.id,arrive:r2.date});return}
 if(act==="stk2-po-tpl"){
  var t=z.poTpls.filter(function(x){return x.id===val("#po-tpl-pick")})[0];
  if(!t){toast("先选择模板");return}
  closeModal();poModal({items:t.items});return}
 if(act==="stk2-tpl-save"){
  var name=val("#s2-tpl-name");if(!name){toast("填模板名");return}
  var items3=stk2ReadRows(el.closest(".card"));
  if(!items3.length){toast("填模板原料");return}
  if(!z[v])z[v]=[];
  z[v].unshift({id:uid("tp"),name:name,items:items3});
  save();render();toast("模板已保存");return}
 if(act==="stk2-tpl-del"){z[v]=z[v].filter(function(x){return x.id!==id});
  save();render();toast("模板已删除");return}
 if(act==="stk2-req-apply"){
  var t2=z.reqTpls.filter(function(x){return x.id===id})[0];if(!t2)return;
  window._stk2Pref={tab:"req-new",items:t2.items};
  stockTab="req-new";render();toast("已套用申购模板 "+t2.name);return}
 if(act==="stk2-po-apply"){
  var t3=z.poTpls.filter(function(x){return x.id===id})[0];if(!t3)return;
  poModal({items:t3.items});return}
 if(act==="stk2-price-apply"){
  var t4=z.priceTpls.filter(function(x){return x.id===id})[0];if(!t4)return;
  t4.items.forEach(function(x){var inv=invByName(x.name);
   if(inv&&x.price>0){inv.cost=x.price;
    z.prices.unshift({id:uid("pr"),item:x.name,supplier:inv.supplier||"",
     price:x.price,kind:"定价",date:localToday()})}});
  save();stockTab="price-cur";render();toast("定价模板已套用");return}
 if(act==="stk2-multi-apply"){
  var t5=(z.multiTpls||[]).filter(function(x){return x.id===id})[0];
  if(!t5)return;
  window._stk2Pref={tab:"inv-multi",items:t5.items,
   main:t5.items[0]?t5.items[0].name:"",mainQty:1};
  stockTab="inv-multi";render();toast("已套用一对多加工模板");return}
 if(act==="stk2-warn-req"||act==="stk2-warn-all"){
  var low=S.inventory.filter(function(i){
   return i.enabled!==false&&(i.qty||0)<=(i.warn||0)*2
    &&(act==="stk2-warn-all"||i.id===id)});
  var items4=low.map(function(i){
   return {name:i.name,qty:Math.max(1,Math.ceil((i.warn||0)*2-(i.qty||0))),
    unit:i.unit,price:i.cost||0}});
  if(!items4.length){toast("暂无预警原料");return}
  z.reqs.unshift({id:uid("rq"),
   no:"SG"+localToday().replace(/-/g,"")+String(z.reqs.length+1).padStart(3,"0"),
   dept:(S.stockDepts||[])[0]||"",date:daysAgo(-1),note:"申购预警生成",
   items:items4,status:"待采购",time:localToday()+" "+nowT()});
  save();stockTab="req-hist";render();
  toast("已生成申购单 "+items4.length+" 项");return}
 if(act==="stk2-bid-save"){
  if(!num("#s2-bid-price")){toast("填投标价");return}
  z.bids.unshift({id:uid("bd"),item:val("#s2-bid-item"),
   qty:num("#s2-bid-qty"),supplier:val("#s2-bid-sup"),
   price:num("#s2-bid-price"),status:"投标中",time:localToday()});
  save();render();toast("投标已保存");return}
 if(act==="stk2-bid-award"){
  var b=z.bids.filter(function(x){return x.id===id})[0];if(!b)return;
  b.status="已中标";var inv2=invByName(b.item);
  if(inv2){inv2.cost=b.price;inv2.supplier=b.supplier}
  z.prices.unshift({id:uid("pr"),item:b.item,supplier:b.supplier,
   price:b.price,kind:"定价",date:localToday()});
  save();render();toast("已中标定价 "+b.item+" "+money(b.price));return}
 if(act==="stk2-contract-save"){
  if(!val("#s2-ct-name")){toast("填合同名");return}
  z.contracts.unshift({id:uid("ct"),supplier:val("#s2-ct-sup"),
   name:val("#s2-ct-name"),start:val("#s2-ct-start"),
   end:val("#s2-ct-end"),amount:num("#s2-ct-amt")});
  save();render();toast("合同已保存");return}
 if(act==="stk2-contract-del"){
  z.contracts=z.contracts.filter(function(x){return x.id!==id});
  save();render();toast("合同已删除");return}
 if(act==="stk2-price-save"){
  if(!num("#s2-pr-price")){toast("填价格");return}
  var rec={id:uid("pr"),item:val("#s2-pr-item"),
   supplier:val("#s2-pr-sup"),price:num("#s2-pr-price"),kind:v,
   date:val("#s2-pr-date")||localToday()};
  z.prices.unshift(rec);
  if(v==="定价"){var inv3=invByName(rec.item);
   if(inv3){inv3.cost=rec.price;inv3.supplier=rec.supplier}}
  save();render();toast(v+"已保存 "+rec.item+" "+money(rec.price));return}
 if(act==="stk2-quote-adopt"){
  var q=z.prices.filter(function(x){return x.id===id})[0];if(!q)return;
  q.kind="定价";var inv4=invByName(q.item);
  if(inv4){inv4.cost=q.price;inv4.supplier=q.supplier}
  save();render();toast("已采用报价定价");return}
 if(act==="stk2-price-cur-save"){
  $$(".s2-cur-price").forEach(function(inp){
   var inv5=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   var p=parseFloat(inp.value)||0;
   if(inv5&&p!==inv5.cost){inv5.cost=p;
    z.prices.unshift({id:uid("pr"),item:inv5.name,
     supplier:inv5.supplier||"",price:p,kind:"定价",date:localToday()})}});
  save();render();toast("当前价格已保存");return}
 if(act==="stk2-acct-save"){
  $$(".s2-open-price").forEach(function(inp){
   var inv6=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   if(inv6)inv6.cost=parseFloat(inp.value)||0});
  if(v==="acct-opening")$$(".s2-open-qty").forEach(function(inp){
   var inv7=S.inventory.filter(function(i){return i.id===inp.dataset.id})[0];
   if(!inv7)return;var nq=parseFloat(inp.value)||0;
   if(nq!==inv7.qty){var diff=nq-inv7.qty;
    if(diff>0)invAdd(inv7,diff,inv7.cost||0,inv7.expire);
    else invConsume(inv7,-diff);
    stockLedgerAdd("期初台账调整",inv7,diff,"期初台账调整表",
     diff*(inv7.cost||0))}});
  save();render();toast("调整已保存");return}
 if(act==="stk2-invoice-save"){
  if(!val("#s2-inv-no")){toast("填发票号");return}
  z.invoices.unshift({id:uid("iv"),supplier:val("#s2-inv-sup"),
   no:val("#s2-inv-no"),amount:num("#s2-inv-amt"),
   date:val("#s2-inv-date")||localToday()});
  save();render();toast("发票已保存");return}
 if(act==="stk2-invoice-del"){
  z.invoices=z.invoices.filter(function(x){return x.id!==id});
  save();render();toast("发票已删除");return}
 if(act==="stk2-auto-save"){
  S.stockRules.autoDeduct=$("#s2-auto").checked;
  save();render();toast("销售自动出库设置已保存");return}
 if(act==="stk2-multi-save"){
  var main=invByName(val("#s2-main")),mq=num("#s2-main-qty");
  var outs=stk2ReadRows(el.closest(".card"));
  if(!main||!mq||!outs.length){toast("填主原料、数量和产出");return}
  var mainAmt=invConsume(main,mq);
  stockLedgerAdd("一对多加工出库",main,-mq,"一对多加工",-mainAmt);
  outs.forEach(function(x){var inv8=invByName(x.name);if(!inv8)return;
   invAdd(inv8,x.qty,x.price>0?x.price:(inv8.cost||0),inv8.expire);
   stockLedgerAdd("一对多加工入库",inv8,x.qty,"一对多加工",
    x.qty*x.price)});
  z.docs.unshift({id:uid("sd"),tab:"inv-multi",name:"一对多加工",
   no:"JG"+localToday().replace(/-/g,"")+String(z.docs.length+1).padStart(3,"0"),
   time:localToday()+" "+nowT(),extra:main.name,note:"主原料 "+mq,
   items:outs,total:outs.reduce(function(a,x){return a+x.qty*x.price},0),dir:1});
  window._stk2Pref=null;save();render();toast("一对多加工已过账");return}
 if(act==="stk2-spot-save"){
  var items5=stk2ReadRows(el.closest(".card"));
  if(!items5.length){toast("填抽盘原料和实盘数");return}
  var notes=[];
  items5.forEach(function(x){var inv9=invByName(x.name);if(!inv9)return;
   var diff=Math.round((x.qty-(inv9.qty||0))*100)/100;
   if(diff>0)invAdd(inv9,diff,inv9.cost||0,inv9.expire);
   else if(diff<0)invConsume(inv9,-diff);
   notes.push(x.name+" 实盘"+x.qty+" 差"+diff);
   stockLedgerAdd("抽盘调整",inv9,diff,"抽盘单",diff*(inv9.cost||0))});
  z.docs.unshift({id:uid("sd"),tab:"inv-spot",name:"抽盘单",
   no:"CP"+localToday().replace(/-/g,"")+String(z.docs.length+1).padStart(3,"0"),
   time:localToday()+" "+nowT(),extra:"",note:notes.join("、"),
   items:items5,total:0,dir:0});
  save();render();toast("抽盘已保存，库存已调整");return}
 if(act==="stk2-sale-import"){
  var lines=val("#s2-sale-text").split(/\n/).map(function(l){
   return l.split(/[,，\t]/)}).filter(function(c){return c.length>=2});
  var items6=[];
  lines.forEach(function(c){var inv10=invByName((c[0]||"").trim());
   var q=parseFloat(c[1])||0;
   if(inv10&&q>0)items6.push({name:inv10.name,qty:q,unit:inv10.unit,
    price:parseFloat(c[2])||inv10.cost||0})});
  if(!items6.length){toast("没有可导入的销售明细（原料名要和库存一致）");return}
  var doc2=stk2ApplyDoc("inv-sale-out",items6,"","销售单据导入",0);
  save();render();toast("销售单据已导入扣减 "+items6.length+" 项 "+doc2.no);return}
 if(act==="stk2-pick-done"){
  var r3=z.reqs.filter(function(x){return x.id===id})[0];if(!r3)return;
  r3.status="已分拣配送";
  z.pick.unshift({no:r3.no,dept:r3.dept,time:localToday()+" "+nowT()});
  save();render();toast("分拣完成，已配送 "+r3.no);return}
 if(act==="stk2-trace-save"){
  z.trace.unshift({id:uid("tr"),supplier:val("#s2-tr-sup"),
   item:val("#s2-tr-item"),text:val("#s2-tr-text"),
   code:"TRACE-"+uid("").slice(0,8).toUpperCase(),time:localToday()});
  save();render();toast("溯源承诺书已保存");return}
 if(act==="stk2-qc-save"){
  var inv11=invByName(val("#s2-qc-item")),qq=num("#s2-qc-qty");
  var res=val("#s2-qc-result");
  if(inv11&&res!=="合格"&&qq>0){
   var qcAmt=invConsume(inv11,qq);
   stockLedgerAdd(res,inv11,-qq,val("#s2-qc-note"),-qcAmt)}
  z.qc.unshift({id:uid("qc"),item:val("#s2-qc-item"),qty:qq,
   result:res,note:val("#s2-qc-note"),time:localToday()+" "+nowT()});
  save();render();toast("质检抽检已保存："+res);return}
 if(act==="stk2-exp-set-save"){
  z.expSet={approver:val("#s2-exp-approver"),limit:num("#s2-exp-limit")};
  save();render();toast("报销设置已保存");return}
 if(act==="stk2-exp-type-add"){
  if(!val("#s2-exp-type-new")){toast("填费用类型");return}
  z.expTypes.push(val("#s2-exp-type-new"));save();render();return}
 if(act==="stk2-exp-type-save"){
  var inp=document.querySelector('.s2-exp-type[data-i="'+id+'"]');
  if(inp&&inp.value.trim())z.expTypes[+id]=inp.value.trim();
  save();render();toast("费用类型已保存");return}
 if(act==="stk2-exp-type-del"){z.expTypes.splice(+id,1);
  save();render();return}
 if(act==="stk2-exp-save"){
  if(!num("#s2-exp-amt")){toast("填报销金额");return}
  if(z.expSet.limit>0&&num("#s2-exp-amt")>z.expSet.limit){
   toast("超过单笔限额 "+money(z.expSet.limit));return}
  z.expenses.unshift({id:uid("ex"),
   no:"BX"+localToday().replace(/-/g,"")+String(z.expenses.length+1).padStart(3,"0"),
   who:val("#s2-exp-who"),kind:val("#s2-exp-kind"),
   amount:num("#s2-exp-amt"),note:val("#s2-exp-note"),
   status:"待审核",time:localToday()+" "+nowT()});
  save();render();toast("报销单已提交待审核");return}
 if(act==="stk2-exp-approve"||act==="stk2-exp-reject"){
  var e2=z.expenses.filter(function(x){return x.id===id})[0];if(!e2)return;
  if(act==="stk2-exp-approve"){
   if(z.petty<e2.amount){toast("备用金不足，先充值");return}
   z.petty=Math.round((z.petty-e2.amount)*100)/100;
   z.pettyLog.unshift({time:localToday()+" "+nowT(),
    note:"报销 "+e2.no,amount:-e2.amount});
   e2.status="已审核已付"}
  else e2.status="已退回";
  save();render();toast("报销单 "+e2.status);return}
 if(act==="stk2-petty-save"){
  if(!num("#s2-petty-amt")){toast("填充值金额");return}
  z.petty=Math.round((z.petty+num("#s2-petty-amt"))*100)/100;
  z.pettyLog.unshift({time:localToday()+" "+nowT(),note:"备用金充值",
   amount:num("#s2-petty-amt")});
  save();render();toast("备用金已充值，余额 "+money(z.petty));return}
 if(act==="stk2-exp-export"){
  var rows=[["报销单号","报销人","费用类型","金额","状态","时间","事由"]]
   .concat(z.expenses.map(function(x){
    return [x.no,x.who,x.kind,x.amount,x.status,x.time,x.note||""]}));
  impDownloadXlsx(rows,"报销明细表.xlsx");toast("报销明细已导出");return}
 if(act==="stk2-mall-store-save"){
  if(!val("#s2-mall-name")){toast("填商城门店名");return}
  z.mallStores.unshift({id:uid("ms"),name:val("#s2-mall-name"),
   group:val("#s2-mall-group"),supplier:val("#s2-mall-sup")});
  save();render();toast("商城门店已保存（本地）");return}
 if(act==="stk2-mall-store-del"){
  z.mallStores=z.mallStores.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-mall-group-add"){
  if(!val("#s2-mall-g-new")){toast("填分组名");return}
  z.mallGroups.push(val("#s2-mall-g-new"));save();render();return}
 if(act==="stk2-mall-group-save"){
  var gi=document.querySelector('.s2-mall-g[data-i="'+id+'"]');
  if(gi&&gi.value.trim())z.mallGroups[+id]=gi.value.trim();
  save();render();toast("分组已保存");return}
 if(act==="stk2-mall-group-del"){z.mallGroups.splice(+id,1);
  save();render();return}
 if(act==="stk2-mall-img-save"){
  if(!window._stk2MallImg){toast("先上传图片");return}
  z.mallImgs.unshift({id:uid("mi"),title:val("#s2-mall-img-title"),
   supplier:val("#s2-mall-img-sup"),img:window._stk2MallImg});
  window._stk2MallImg=null;save();render();
  toast("首页图片已保存（本地）");return}
 if(act==="stk2-mall-img-del"){
  z.mallImgs=z.mallImgs.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-seller-add"){
  if(!val("#s2-seller-name")){toast("填外销人名");return}
  z.sellers.unshift({id:uid("se"),name:val("#s2-seller-name"),
   phone:val("#s2-seller-phone")});
  save();render();toast("外销人已保存");return}
 if(act==="stk2-seller-del"){
  z.sellers=z.sellers.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-replace-save"){
  if(!val("#s2-rep-from")||!val("#s2-rep-to")){toast("选原原料和替换原料");return}
  z.replace.unshift({id:uid("rp"),from:val("#s2-rep-from"),
   to:val("#s2-rep-to"),rate:num("#s2-rep-rate")||1});
  save();render();toast("替换方案已保存");return}
 if(act==="stk2-replace-apply"){
  var rp=z.replace.filter(function(x){return x.id===id})[0];if(!rp)return;
  var n=0;
  S.dishes.forEach(function(d){
   if(d.costCard&&d.costCard.items)d.costCard.items.forEach(function(x){
    if(x.name===rp.from){x.name=rp.to;x.invId="";
     x.qty=Math.round((x.qty||0)*rp.rate*1000)/1000;n++}})});
  save();render();toast("已替换成本卡原料 "+n+" 处");return}
 if(act==="stk2-replace-del"){
  z.replace=z.replace.filter(function(x){return x.id!==id});
  save();render();return}
 if(act==="stk2-count-tpl-apply"){
  stockTab="count";render();toast("已套用盘点单模板，去盘点");return}
}
