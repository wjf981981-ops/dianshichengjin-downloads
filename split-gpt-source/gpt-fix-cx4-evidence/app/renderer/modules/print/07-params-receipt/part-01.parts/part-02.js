function coMarketTable(){
 if(typeof co!=="undefined"&&co&&co.tableId)return tableById(co.tableId);
 return null}
function ctxMarketTable(ctx){
 if(ctx==="table")return (typeof curTable!=="undefined"&&curTable)?tableById(curTable):null;
 if(ctx==="pre")return preMarketTable();
 return null}
function preMarketTable(){
 var r=(typeof preRes==="function")?preRes():null;
 var nm=r?r.table:((typeof rvDraftForm!=="undefined"&&rvDraftForm)?rvDraftForm.table:"");
 return nm?marketTableObj(nm):null}
function marketBindingsFor(kind,id){
 return marketList().filter(function(m){
  return m.on&&(m[kind]||[]).indexOf(id)>=0})}
function marketBindCheck(kinds,ids,table){
 var bound=[];
 (kinds||[]).forEach(function(k){(ids||[]).forEach(function(id){
  if(!id)return;
  marketBindingsFor(k,id).forEach(function(m){
   if(bound.indexOf(m)<0)bound.push(m)})})});
 if(!bound.length)return{ok:true,markets:[],cur:null,reason:""};
 var cur=marketForTable(table,nowT());
 if(cur&&bound.some(function(m){return m.id===cur.id}))
  return{ok:true,markets:bound,cur:cur,reason:""};
 var names=bound.map(function(m){
  return m.name+"（"+m.start+"-"+m.end+"）"}).join("、");
 return{ok:false,markets:bound,cur:cur,
  reason:"仅限"+names+"可用，现在是"+(cur?cur.name:"其他时段")}}
function promoMarketOk(p,table){
 if(!p)return true;
 return marketBindCheck(["promos","groupBuys","recharge"],[p.id],table).ok}
function couponMarketCheck(c,table){
 if(!c)return{ok:true,markets:[],cur:null,reason:""};
 var ids=[c.id,c.tplId];
 var tpl=(S.coupons||[]).filter(function(x){
  return (c.tplId&&x.id===c.tplId)||x.name===c.name})[0];
 if(tpl)ids.push(tpl.id);
 return marketBindCheck(["coupons","groupBuys"],ids,table)}
/* split-gpt: dishMarketState 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function marketNow(table){
 var c=ensurePriceCfg();if(!c.marketOn)return null;
 return marketForTable(table,nowT())}
/* split-gpt: dishActivityOn 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* 当前应卖价：活动价 > 市别价 > 原价（规格价在选规格时定） */
/* split-gpt: dishPriceNow 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* 菜品设置快速改价：列表里直接改价格/会员价，失焦或回车保存 */
document.addEventListener("change",function(e){
 var el=e.target;
 if(!el.classList||!el.classList.contains("dish-quick-price"))return;
 var d=dishById(el.getAttribute("data-id")),kind=el.getAttribute("data-kind");
 if(!d||(kind!=="price"&&kind!=="member"))return;
 var old=kind==="price"?d.price:d.member;
 if(typeof permCan==="function"&&!permCan("op_price")){
  el.value=old;toast("没有改价权限");return}
 var raw=String(el.value).trim(),nv=parseFloat(raw);
 if(raw===""&&kind==="member")nv=d.price;
 if(validPrice(nv)==null){el.value=old;
  toast("价格填 0 到 "+PRICE_MAX+" 之间的数");return}
 nv=Math.round(nv*100)/100;
 if(nv===old){el.value=nv;return}
 d[kind]=nv;el.value=nv;
 opLog("收银台（老板）","老板","改价","—",nv,
  d.name+(kind==="member"?" 会员价 ":" 价格 ")+money(old)+" → "+money(nv));
 flushSave();toast(d.name+(kind==="member"?"会员价":"价格")+"已改 "+money(nv))});
document.addEventListener("keydown",function(e){
 if(e.key==="Enter"&&e.target.classList
  &&e.target.classList.contains("dish-quick-price")){
  e.preventDefault();e.target.blur()}});
/* 市别绑定菜品填了市别价：自动勾选该菜并打开启用市别价，保存即生效 */
document.addEventListener("change",function(e){
 var el=e.target;
 if(!el.classList||!el.classList.contains("mk-dish-price-input"))return;
 if(!(parseFloat(el.value)>0))return;
 var item=el.closest(".mk-dish-item"),cb=item&&item.querySelector(".mk-b-dish");
 if(cb)cb.checked=true;
 var on=document.getElementById("mk-market-on");if(on)on.checked=true});
/* split-gpt: dishHasSpec 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* ---- 结账参数（全局） ---- */
document.addEventListener("change",function(e){
 var el=e.target;if(!el.getAttribute||el.getAttribute("data-pay-toggle")===null)return;
 var i=parseInt(el.getAttribute("data-pay-toggle"),10),x=payListEnsure()[i];
 if(!x)return;x.on=el.checked;payListSyncFlags();save();render();
 toast(x.name+(x.on?" 已启用，结账页能选":" 已停用，结账页不出现"))});
function payListEnsure(){
 if(!S.settings)S.settings={};
 var cc=(S.checkoutCfg||{});
 if(!Array.isArray(S.settings.payList)||!S.settings.payList.length){
  S.settings.payList=[
   {name:"微信",on:S.settings.payWechat!==false},
   {name:"支付宝",on:S.settings.payAlipay!==false},
   {name:"现金",on:S.settings.payCash!==false},
   {name:"刷卡",on:S.settings.payCard!==false},
   {name:"签单",on:cc.allowCredit!==false},
   {name:"挂账",on:cc.allowCredit!==false},
   {name:"团购验券",on:true},
   {name:"会员余额",on:false},
   {name:"免单",on:cc.allowFree!==false},
   {name:"抖音团购",on:false},{name:"美团团购",on:false},
   {name:"储值卡",on:false},{name:"代金券",on:false},
   {name:"云闪付",on:false},{name:"银行卡转账",on:false}]}
 ["抖音团购","美团团购","储值卡","代金券","云闪付","银行卡转账","会员余额"].forEach(function(n){
  if(!S.settings.payList.some(function(x){return x.name===n}))
   S.settings.payList.push({name:n,on:false})});
 return S.settings.payList}
function payListSyncFlags(){
 var L=payListEnsure(),m={};L.forEach(function(x){m[x.name]=!!x.on});
 S.settings.payWechat=!!m["微信"];S.settings.payAlipay=!!m["支付宝"];
 S.settings.payCash=!!m["现金"];S.settings.payCard=!!m["刷卡"]}
function payNamesOn(){return payListEnsure().filter(function(x){return x.on})
 .map(function(x){return x.name})}
/* 支付方式下拉：只列已开通的，同步支付设置 */
function payMethodOptionsHtml(sel){
 var names=payNamesOn();if(!names.length)names=["现金"];
 return names.map(function(n){return '<option value="'+esc(n)+'"'
  +(n===sel?" selected":"")+">"+esc(n)+"</option>"}).join("")}
function ensureCheckoutCfg(){
 if(!S.checkoutCfg)S.checkoutCfg={};
 var c=S.checkoutCfg,def={allowCombo:true,allowSplit:true,allowAA:true,
  allowFree:true,allowCredit:true,allowPoints:true,pointsPerYuan:100,
  pointsMaxPct:50,allowPrepaid:false,allowInvoice:true,
  minDiscount:0,managerCode:"",freeNeedReason:true,creditNeedName:true,creditLimit:0,
  cashRequireReceived:false,defaultPrint:true,defaultCopies:1,
  defaultDrawer:true,roundDefault:"biz",serviceFeeBase:"subtotal",
  payMethods:"微信,支付宝,现金,刷卡,签单,挂账,团购验券,会员余额,免单"};
 Object.keys(def).forEach(function(k){if(c[k]===undefined)c[k]=def[k]});
 return c}
/* ---- 审计C: 退款状态/预付/押金/分单/回库纯判断 ---- */
function refundChannelStatusOk(d){
 if(!d)return false;
 /* refundStatus 字段语义就是退款状态, success 可认; 通用 status/tradeStatus
    的 success 是原支付成功(查单常回), 当退款成功会假落账钱没退, 不认 */
 var rs=String(d.refundStatus||"").toLowerCase();
 if(rs)return rs==="refunded"||rs==="refund_success"||rs==="success"
  ||rs==="succeeded"||rs==="refund_succeeded";
 var s=String((d.status||d.tradeStatus||d.payStatus||d.state)||"")
  .toLowerCase();
 return s==="refunded"||s==="refund_success"||s==="refund_succeeded"}
function refundResponseFen(d){
 if(!d)return null;
 var v=d.refundAmountFen!=null?d.refundAmountFen
  :d.refundFen!=null?d.refundFen
  :d.refund_amount_fen!=null?d.refund_amount_fen:null;
 if(v!=null&&isFinite(+v))return Math.round(+v);
 v=d.refundAmount!=null?d.refundAmount
  :d.refund_amount!=null?d.refund_amount:null;
 if(v!=null&&isFinite(+v))return Math.round(+v*100);
 return null}
function prepaidValidate(acct,amt,memberId){
 amt=Math.round((+amt||0)*100)/100;
 if(!(amt>0))return{ok:true,amt:0};
 if(!acct)return{ok:false,error:"预付抵扣先选预付款账户，没选不抵扣"};
 if(acct.status&&acct.status!=="正常")
  return{ok:false,error:"预付款账户已"+acct.status+"，不能抵扣"};
 if(acct.memberId&&memberId&&acct.memberId!==memberId)
  return{ok:false,error:"这个预付款账户不是当前会员的，不能抵扣"};
 if(amt>(+acct.balance||0)+0.005)
  return{ok:false,error:"预付余额不足：余额 "+money(acct.balance||0)
   +"，本次抵扣 "+money(amt)};
 return{ok:true,amt:amt}}
function splitItemKeysOf(items){var seen={},out=[];
 (items||[]).forEach(function(i){var k=i&&(i.key||i);
  if(k&&!seen[k]){seen[k]=1;out.push(k)}});return out}
function splitCheckoutKey(base,items){
 return (base||"split")+"|split|"
  +splitItemKeysOf(items).slice().sort().join(",")}
function splitKeysOverlap(a,b){var seen={};
 (a||[]).forEach(function(k){seen[k]=1});
 return (b||[]).some(function(k){return !!seen[k]})}
function depositCashNetCalc(list,date,fromTime){
 var net=0;(list||[]).forEach(function(x){
  if(!x||x.method!=="现金"||x.bizDate!==date)return;
  if(fromTime&&String(x.time||"").slice(11)<=fromTime)return;
  if(x.kind==="收押金"&&x.status==="已收")net+=(+x.amount||0);
  else if(x.kind==="退押金"&&x.status==="已退")net-=(+x.amount||0)});
 return Math.round(net*100)/100}
function prepaidCashNetCalc(list,date,fromTime){
 var net=0;(list||[]).forEach(function(x){
  if(!x||x.method!=="现金"||x.bizDate!==date)return;
  if(fromTime&&String(x.time||"").slice(11)<=fromTime)return;
  if(x.kind==="收预付"&&x.status==="已收")net+=(+x.amount||0);
  else if(x.kind==="退预付"&&x.status==="已退")net-=(+x.amount||0)});
 return Math.round(net*100)/100}
function restoreAllocPlan(alloc,dq){
 var parts=[],left=Math.round((+dq||0)*1000)/1000;
 (alloc||[]).forEach(function(a){
  if(left<=0.0001||!a)return;
  var avail=Math.round(((+a.qty||0)-(+a.restored||0))*1000)/1000;
  if(avail<=0)return;
  var take=Math.min(avail,left);
  a.restored=Math.round(((+a.restored||0)+take)*1000)/1000;
  left=Math.round((left-take)*1000)/1000;
  parts.push({batchId:a.batchId||"",qty:take,price:+a.price||0,
   expire:a.expire||"",inAt:a.inAt||"",wh:a.wh||"",
   quarantine:!!a.quarantine,untraced:!!a.untraced})});
 return{parts:parts,untraced:Math.max(0,left)}}
/* ---- 预付款账户/流水 ---- */
function prepaidAccounts(){
 if(!Array.isArray(S.prepaidAccounts))S.prepaidAccounts=[];
 return S.prepaidAccounts}
function prepaidAcctById(id){
 return prepaidAccounts().filter(function(a){return a.id===id})[0]||null}
function prepaidLedgerAdd(kind,acct,amount,method,tradeNo,status,billId,note){
 if(!Array.isArray(S.prepaidLedger))S.prepaidLedger=[];
 var rec={id:uid("pp"),time:today()+" "+nowT(),bizDate:today(),
  shift:typeof currentShiftLabel==="function"?currentShiftLabel():"",
  cashier:typeof loginPersonName==="function"?loginPersonName():"",
  kind:kind,acctId:acct?acct.id:"",name:acct?acct.name:"",
  phone:acct?acct.phone||"":"",amount:Math.round((+amount||0)*100)/100,
  balanceAfter:acct?Math.round((+acct.balance||0)*100)/100:null,
  method:method||"",tradeNo:tradeNo||"",status:status||"",
  billId:billId||"",note:note||""};
 S.prepaidLedger.unshift(rec);return rec}
/* ---- 押金流水 ---- */
function depositLedgerAdd(kind,amount,method,tradeNo,status,ref,note){
 if(!Array.isArray(S.depositLedger))S.depositLedger=[];
 ref=ref||{};
 var rec={id:uid("dep"),time:today()+" "+nowT(),bizDate:today(),
  shift:typeof currentShiftLabel==="function"?currentShiftLabel():"",
  cashier:typeof loginPersonName==="function"?loginPersonName():"",
  kind:kind,amount:Math.round((+amount||0)*100)/100,
  method:method||"现金",tradeNo:tradeNo||"",status:status||"",
  resId:ref.resId||"",tableId:ref.tableId||"",billId:ref.billId||"",
  name:ref.name||"",table:ref.table||"",note:note||""};
 S.depositLedger.unshift(rec);return rec}
/* 清台退押金: 营业中桌押金清零前必须记退押金流水(进交班现金净额);
   已结账(paid)桌押金已在结账时抵扣/退剩余, 清台不再重复退 */
function depositRefundOnClear(t,note){
 if(!t||t.status==="paid")return 0;
 var amt=Math.round((+t.deposit||0)*100)/100;
 if(!(amt>0))return 0;
 depositLedgerAdd("退押金",amt,t.depositMethod||"现金",t.depositTradeNo||"","已退",
  {tableId:t.id||"",table:t.name||""},note||"清台退押金");
 return amt}
/* 押金转桌: 转/并/联/拆台押金只换桌不流动现金, 记审计流水(待抵扣, 不进交班现金) */
function depositTransferLedger(fromT,toT,amt,note){
 amt=Math.round((+amt||0)*100)/100;
 if(!(amt>0)||!fromT||!toT)return 0;
 depositLedgerAdd("押金转桌",amt,fromT.depositMethod||"现金",fromT.depositTradeNo||"","待抵扣",
  {tableId:toT.id||"",table:toT.name||""},
  (note||"押金转桌")+" "+(fromT.name||"")+"→"+(toT.name||""));
 return amt}
/* ---- 打印设置（全局） ---- */
function ensurePrintSettings(){
 var c=ensurePrintCfg();
 var def={autoRetry:true,retrySec:30,maxRetries:5,faultVoice:true,
  faultModal:false,failover:true,recordKeep:300,queueKeepDays:7,
  splitKitchen:false,mergeSameDish:true,sortKitchen:"order",
  mobilePrint:true,cloudPrintUrl:"",cloudPrintToken:"",
  defaultFront:"",defaultKitchen:"",backupFront:"",backupKitchen:"",
  heartbeatSec:60,autoReconnect:true,printDelaySec:0,labelW:40,labelH:30};
 Object.keys(def).forEach(function(k){if(c[k]===undefined)c[k]=def[k]});
 return c}

/* ===== 票据排版引擎（客如云式正式小票）：80mm=48列 / 58mm=32列，汉字占2列 ===== */
function tkCols(tc){return (tc&&tc.paper)==="58"?32:48}
function tkW(s){s=String(s==null?"":s);var w=0;
 for(var i=0;i<s.length;i++){var ch=s.charAt(i);
  w+=(s.charCodeAt(i)>0xFF||ch==="¥"||ch==="￥")?2:1}return w}
function tkPadR(s,w){s=String(s==null?"":s);var d=w-tkW(s);
 return d>0?s+new Array(d+1).join(" "):s}
function tkPadL(s,w){s=String(s==null?"":s);var d=w-tkW(s);
 return d>0?new Array(d+1).join(" ")+s:s}
function tkCenter(s,cols){s=String(s==null?"":s);var d=cols-tkW(s);
 return d>0?new Array(Math.floor(d/2)+1).join(" ")+s:s}
function tkWrap(s,w){s=String(s==null?"":s);var out=[],cur="",cw=0;
 for(var i=0;i<s.length;i++){var ch=s.charAt(i),c=tkW(ch);
  if(cw+c>w&&cur){out.push(cur);cur="";cw=0}cur+=ch;cw+=c}
 if(cur||!out.length)out.push(cur);return out}
function tkKV(label,value,cols){value=String(value==null?"":value);
 if(tkW(label)+tkW(value)+1>cols)
  return tkWrap(label,cols).concat([tkPadL(value,cols)]);
 return [tkPadR(label,cols-tkW(value))+value]}
function tkKV2(a,b,cols){a=String(a||"");b=String(b||"");
 if(!b)return a?[a]:[];if(!a)return [b];
 var half=Math.floor(cols/2);
 if(tkW(a)>=half||tkW(b)>cols-half)return [a,b];
 return [tkPadR(a,half)+b]}
function tkNum(n){var dec=2;
 try{if(typeof S!=="undefined"&&S&&S.priceCfg&&S.priceCfg.decimals!==undefined)
  dec=Math.max(0,Math.min(2,parseInt(S.priceCfg.decimals,10)||0))}catch(e){}
 return (Math.round((+n||0)*100)/100).toFixed(dec)}
function tkSep(tc){return ticketSepLine(tc)||new Array(tkCols(tc)+1).join("-")}
/* 票头：店名居中 / 页眉 / 电话地址居中 / 单据名居中 / 元信息两列 / 分隔线 */
function tkAlignLine(l,cols,align){
 if(align==="left")return l;
 if(align==="right")return tkPadL(l,cols);
 return tkCenter(l,cols)}
function __fsc104830(__fsL104829){
__fsL104829.st=(S.store);__fsL104829.cfg=(ensureReceiptCfg());__fsL104829.cols=(tkCols(__fsL104829.tc));__fsL104829.lines=([]);
__fsL104829.storeLines=([]);__fsL104829.titleLines=([]);
if(!__fsL104829.skipStore&&__fsL104829.tc.showStore)tkWrap(__fsL104829.st.name,__fsL104829.cols).forEach(function(l){
  __fsL104829.storeLines.push(tkAlignLine(l,__fsL104829.cols,__fsL104829.tc.storeAlign||"center"))});
tkWrap(__fsL104829.title,__fsL104829.cols).forEach(function(l){
  __fsL104829.titleLines.push(tkAlignLine(l,__fsL104829.cols,__fsL104829.tc.titleAlign||"center"))});
__fsL104829.titleFirst=(__fsL104829.tc.titlePos==="top"||__fsL104829.tc.storePos==="afterTitle");
if(__fsL104829.titleFirst)__fsL104829.lines=__fsL104829.lines.concat(__fsL104829.titleLines,__fsL104829.storeLines);
 else __fsL104829.lines=__fsL104829.lines.concat(__fsL104829.storeLines,__fsL104829.titleLines);
}
function __fsc104831(__fsL104829){
if(!__fsL104829.skipStore){
  __fsL104829.hd=(__fsL104829.tc.headerText||__fsL104829.cfg.header);
  if(__fsL104829.hd)tkWrap(__fsL104829.hd,__fsL104829.cols).forEach(function(l){__fsL104829.lines.push(tkCenter(l,__fsL104829.cols))});
  if(__fsL104829.tc.showPhone&&__fsL104829.st.phone)__fsL104829.lines.push(tkCenter("电话 "+__fsL104829.st.phone,__fsL104829.cols));
  if(__fsL104829.tc.showAddr&&__fsL104829.st.address)tkWrap(__fsL104829.st.address,__fsL104829.cols).forEach(function(l){
   __fsL104829.lines.push(tkCenter(l,__fsL104829.cols))})}
__fsL104829.lines.push(tkSep(__fsL104829.tc));
(__fsL104829.meta||[]).forEach(function(p){
  tkKV2(p[0],p[1],__fsL104829.cols).forEach(function(l){__fsL104829.lines.push(l)})});
if(__fsL104829.meta&&__fsL104829.meta.length)__fsL104829.lines.push(tkSep(__fsL104829.tc));
return {__r:1,v:(__fsL104829.lines)};
}
function tkHead(tc,title,meta,skipStore){var __fsL104829={__this:this,__args:arguments};__fsL104829.tc=tc;__fsL104829.title=title;__fsL104829.meta=meta;__fsL104829.skipStore=skipStore;var __hs=[__fsc104830,__fsc104831];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104829);if(__o&&__o.__r)return __o.v}}
function tkFoot(tc,thanks){
 var st=S.store,cols=tkCols(tc),lines=[tkSep(tc)];
 if(thanks!==false)lines.push(tkCenter("谢谢惠顾，欢迎再来",cols));
 if(tc.showPhone&&st.phone)lines.push(tkCenter("电话 "+st.phone,cols));
 if(tc.showAddr&&st.address)tkWrap(st.address,cols).forEach(function(l){
  lines.push(tkCenter(l,cols))});
 return lines}
/* 菜品实际单价：会员结账显示会员价，活动/团购价即成交价，原价另行标注 */
function tkUnitPrice(i,isMember){
 var d=dishById(i.dishId),retail=i.basePrice!=null?i.basePrice:i.price;
 var unit=i.price,label=i.priceLabel||"";
 if(isMember&&d&&d.member!=null){
  var mp=i.weight?Math.round(d.member*i.weight*100)/100:d.member;
  if(mp<unit){unit=mp;label="会员价"}}
 return {unit:unit,retail:retail,label:label,
  save:Math.max(0,Math.round((retail-unit)*100)/100)}}
/* 菜品表：菜名/数量/单价/金额四列对齐，规格做法备注缩进，赠退标注 */
function __fsp104833(__fsL104832){return (__fsL104832.items||[])}
function __fsc104836(__fsL104832){
if(__fsL104832.__up.opts.groupCat){__fsL104832._d0=(dishById(__fsL104832.i.dishId));__fsL104832._cat=((__fsL104832._d0&&__fsL104832._d0.cat)||__fsL104832.i.cat||"其他");
   if(__fsL104832._cat!==__fsL104832.__up._lastCat){__fsL104832.__up._lastCat=__fsL104832._cat;__fsL104832.__up.lines.push("【"+__fsL104832._cat+"】")}}
__fsL104832.up=(tkUnitPrice(__fsL104832.i,__fsL104832.__up.opts.isMember));
__fsL104832.tag=(isGiftItem(__fsL104832.i)?"（赠）":__fsL104832.i.status==="returned"?"（退）":__fsL104832.i.waitCall?"（等叫）":__fsL104832.i.slow?"（缓上）":__fsL104832.i.called?"（叫起）":__fsL104832.i.pack?"（打包）":"");
__fsL104832.amt=(isGiftItem(__fsL104832.i)?0:__fsL104832.up.unit*(__fsL104832.i.qty||0));
if(isGiftItem(__fsL104832.i))__fsL104832.amt=null;
if(__fsL104832.i.status==="returned")__fsL104832.amt=-Math.abs(__fsL104832.amt);
__fsL104832.qtyTxt=(String(Math.round((__fsL104832.i.qty||0)*100)/100));
__fsL104832.nameLines=(tkWrap(__fsL104832.i.name+__fsL104832.tag,__fsL104832.__up.nameW));
__fsL104832.dsh=(dishById(__fsL104832.i.dishId));
__fsL104832.memUnit=((__fsL104832.dsh&&__fsL104832.dsh.member!=null)
   ?(__fsL104832.i.weight?Math.round(__fsL104832.dsh.member*__fsL104832.i.weight*100)/100:__fsL104832.dsh.member):__fsL104832.up.unit);
if(__fsL104832.__up.opts.isMember)__fsL104832.memUnit=__fsL104832.up.unit;
__fsL104832.__up.lines.push(tkPadR(__fsL104832.nameLines[0],__fsL104832.__up.nameW)
   +(__fsL104832.__up.showQty?tkPadL(__fsL104832.qtyTxt,__fsL104832.__up.qtyW):"")
   +(__fsL104832.__up.showPrice?tkPadL(__fsL104832.__up.dual?tkNum(__fsL104832.up.retail):money(__fsL104832.up.unit),__fsL104832.__up.priceW):"")
   +(__fsL104832.__up.dual&&__fsL104832.__up.showPrice?tkPadL(tkNum(__fsL104832.memUnit),__fsL104832.__up.memW):"")
   +(__fsL104832.__up.showAmt?tkPadL(__fsL104832.amt==null?"赠送":(__fsL104832.__up.dual?tkNum(__fsL104832.amt):money(__fsL104832.amt)),__fsL104832.__up.amtW):""));
__fsL104832.nameLines.slice(1).forEach(function(l){__fsL104832.__up.lines.push("  "+l)});
__fsL104832.subs=([]);
}
function __fsc104837(__fsL104832){
if(!__fsL104832.__up.dual&&__fsL104832.up.save>0&&!isGiftItem(__fsL104832.i)&&__fsL104832.i.status!=="returned")
   __fsL104832.subs.push((__fsL104832.up.label||"优惠价")+" 原价"+money(__fsL104832.up.retail)
    +" 省"+money(__fsL104832.up.save*(__fsL104832.i.qty||0)));
}
function __fsc104838(__fsL104832){
if(__fsL104832.__up.dual&&__fsL104832.up.label&&__fsL104832.up.label!=="会员价"
   &&!isGiftItem(__fsL104832.i)&&__fsL104832.i.status!=="returned")
   __fsL104832.subs.push(__fsL104832.up.label+" 省"+tkNum(__fsL104832.up.save*(__fsL104832.i.qty||0)));
  else if(__fsL104832.up.label&&__fsL104832.up.label!=="会员价")__fsL104832.subs.push(__fsL104832.up.label);
if(__fsL104832.__up.tc.showWeight&&__fsL104832.i.weight&&__fsL104832.i.name.indexOf("斤")<0)
   __fsL104832.subs.push("称重 "+__fsL104832.i.weight+"斤");
}
function __fsc104839(__fsL104832){
if(__fsL104832.__up.tc.showTaste&&__fsL104832.i.taste)__fsL104832.subs.push("口味："+__fsL104832.i.taste);
if(__fsL104832.i.waitCall)__fsL104832.subs.push("★等叫：先别做，等叫起再做");
if(__fsL104832.i.pack)__fsL104832.subs.push("★打包");
if(__fsL104832.__up.tc.showNote&&__fsL104832.i.note&&__fsL104832.i.note!==__fsL104832.i.taste)__fsL104832.subs.push(__fsL104832.i.note);
__fsL104832.subs.forEach(function(s){
   tkWrap(s,__fsL104832.__up.cols-2).forEach(function(l){__fsL104832.__up.lines.push("  "+l)})})
}
function __fsd104835(Lup,__this,__args,i){var __fsL104832={__up:Lup,__this:__this,__args:__args};__fsL104832.i=i;var __hs=[__fsc104836,__fsc104837,__fsc104838,__fsc104839];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104832);if(__o&&__o.__r)return __o.v}}
function __fsp104834(__fsL104832){return (function (i){return __fsd104835(__fsL104832,this,arguments,i)})}
function __fsc104840(__fsL104832){
__fsL104832.opts=__fsL104832.opts||{};
__fsL104832.cols=(tkCols(__fsL104832.tc));
__fsL104832.showQty=(__fsL104832.opts.forceCols||__fsL104832.tc.showQty!==false);
__fsL104832.showPrice=(__fsL104832.opts.forceCols||__fsL104832.tc.showUnitPrice!==false);
__fsL104832.showAmt=(__fsL104832.opts.forceCols||__fsL104832.tc.showAmount!==false);
__fsL104832.dual=(!!__fsL104832.opts.dualPrice);
__fsL104832.qtyW=(__fsL104832.showQty?(__fsL104832.cols===32?4:6):0);
__fsL104832.priceW=(__fsL104832.showPrice?(__fsL104832.dual?(__fsL104832.cols===32?6:8):(__fsL104832.cols===32?7:9)):0);
__fsL104832.memW=(__fsL104832.dual&&__fsL104832.showPrice?(__fsL104832.cols===32?6:8):0);
__fsL104832.amtW=(__fsL104832.showAmt?(__fsL104832.dual?(__fsL104832.cols===32?6:8):(__fsL104832.cols===32?8:10)):0);
__fsL104832.nameW=(__fsL104832.cols-__fsL104832.qtyW-__fsL104832.priceW-__fsL104832.memW-__fsL104832.amtW);
__fsL104832.lines=([tkPadR("菜名",__fsL104832.nameW)
  +(__fsL104832.showQty?tkPadL("数量",__fsL104832.qtyW):"")
  +(__fsL104832.showPrice?tkPadL(__fsL104832.dual?"零售价":"单价",__fsL104832.priceW):"")
  +(__fsL104832.dual&&__fsL104832.showPrice?tkPadL("会员价",__fsL104832.memW):"")
  +(__fsL104832.showAmt?tkPadL("金额",__fsL104832.amtW):"")]);
__fsL104832._lastCat=(null);
void(__fsp104833(__fsL104832).forEach(__fsp104834(__fsL104832)));
return {__r:1,v:(__fsL104832.lines)};
}
function tkItemLines(items,tc,opts){var __fsL104832={__this:this,__args:arguments};__fsL104832.items=items;__fsL104832.tc=tc;__fsL104832.opts=opts;var __hs=[__fsc104840];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104832);if(__o&&__o.__r)return __o.v}}
