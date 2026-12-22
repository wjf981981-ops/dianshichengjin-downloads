/* ---------- 当日出炉 / 临期批次与折扣 ---------- */
function bkFmtDt(d){return d.getFullYear()+"-"
 +String(d.getMonth()+1).padStart(2,"0")+"-"
 +String(d.getDate()).padStart(2,"0")+" "
 +String(d.getHours()).padStart(2,"0")+":"
 +String(d.getMinutes()).padStart(2,"0")}
function bkBatchRowHtml(x){
 var st=bkBatchState(x),c=bkCfg();
 var base=x.price||0;
 var discPrice=st.key==="near"?bkR2(base*c.nearDisc/10):base;
 return '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line);align-items:center">'
  +'<span class="grow"><b>'+esc(x.item)+" × "+x.qty+'</b> '
  +'<span class="badge '+st.cls+'">'+st.label+'</span>'
  +(st.key==="near"?'<span class="badge b-res">临期 '+c.nearDisc+' 折</span>':"")
  +'<br><span class="muted">出炉 '+esc(x.bakedAt)+" · 到期 "+esc(x.expireAt)
  +" · 保质期 "+x.shelfDays+" 天"
  +(base?" · 原价 "+money(base)+(st.key==="near"?" → "+money(discPrice):""):"")
  +'</span></span>'
  +(st.key==="expired"
    ?'<span class="badge b-off">已过期 · 不能售卖</span>'
     +'<button class="mini red" data-bk-act="batch-del" data-id="'+x.id+'">下架</button>'
    :st.key==="soldout"?""
    :'<button class="btn pri" data-bk-act="batch-add" data-id="'+x.id+'">'
     +(st.key==="near"?"临期折扣加入":"加入收银")+'</button>'
     +'<button class="btn" data-bk-act="batch-sold" data-id="'+x.id+'">已售完</button>'
     +'<button class="mini red" data-bk-act="batch-del" data-id="'+x.id+'">下架</button>')
  +'</div>'}
function bkBatchOpen(){
 var b=bkData();
 var dishes=S.dishes.filter(function(d){return BK_CATS.indexOf(d.cat)>=0&&!d.weighed});
 var list=b.batches.slice().sort(function(a,c){
  return String(a.expireAt)<String(c.expireAt)?-1:1});
 showModal("<h2>出炉批次 · 临期折扣</h2>"
  +'<div class="row" style="gap:8px;flex-wrap:wrap">'
  +'<span class="badge b-res">当日出炉 '+b.batches.filter(function(x){
     return bkBatchState(x).key==="today"}).length+' 批</span>'
  +'<span class="badge b-busy">临期 '+bkNearBatches().length+' 批 · '+bkCfg().nearDisc+' 折</span>'
  +'<span class="badge b-busy">价签打印机未接通 · 折扣在收银单生效</span></div>'
  +'<div class="cols" style="margin-top:12px">'
  +'<label class="f"><span>产品</span><select id="bkb-item">'
  +(dishes.length?dishes.map(function(d){
     return '<option value="'+esc(d.name)+'" data-price="'+d.price+'">'
      +esc(d.name)+" · "+money(d.price)+'</option>'}).join("")
    :'<option value="现烤吐司" data-price="28">现烤吐司 · 28</option>')
  +'</select></label>'
  +'<label class="f"><span>数量</span><input id="bkb-qty" type="number" min="1" value="20"></label>'
  +'<label class="f"><span>单价（元）</span><input id="bkb-price" type="number" min="0" step="0.1" value="'
  +(dishes[0]?dishes[0].price:28)+'"></label>'
  +'<label class="f"><span>保质期（小时）</span><input id="bkb-hours" type="number" min="1" step="1" value="48"></label>'
  +'</div><div class="row"><button class="btn pri big" data-bk-act="batch-register">现烤出炉登记</button>'
  +'<span class="muted">出炉时间按现在记，到期前 '+bkCfg().nearHours+' 小时自动临期 '+bkCfg().nearDisc+' 折。</span></div>'
  +(list.length?'<div style="margin-top:10px">'+list.map(bkBatchRowHtml).join("")+'</div>'
    :'<p class="muted">暂无出炉批次，烤好一炉点上面登记。</p>')
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)}
function bkBatchRegister(){
 var sel=document.getElementById("bkb-item");
 var name=sel?sel.value:"";
 if(!name){toast("选出炉产品");return}
 var qty=Math.max(1,parseInt((document.getElementById("bkb-qty")||{}).value,10)||1);
 var price=Math.max(0,parseFloat((document.getElementById("bkb-price")||{}).value)||0);
 var hours=Math.max(1,parseFloat((document.getElementById("bkb-hours")||{}).value)||48);
 var now=new Date(),exp=new Date(now.getTime()+hours*3600000);
 bkData().batches.unshift({id:uid("bkb"),item:name,qty:qty,price:price,
  bakedAt:bkFmtDt(now),expireAt:bkFmtDt(exp),
  shelfDays:Math.round(hours/24*10)/10,status:"在售"});
 if(typeof log==="function")log("现烤出炉",name+" ×"+qty+" 保质期 "+hours+" 小时");
 save();bkBatchOpen();render();
 toast(name+" 已出炉登记（当日出炉）")}
function bkBatchAdd(id){
 var x=bkData().batches.filter(function(b){return b.id===id})[0];
 if(!x)return;
 var st=bkBatchState(x);
 if(st.key==="expired"){toast(x.item+" 已过期，不能售卖，先下架");return}
 if(st.key==="soldout"||(x.qty||0)<=0){toast(x.item+" 这批已售完");return}
 var d=S.dishes.filter(function(dd){return dd.name===x.item})[0];
 var base=x.price||(d?d.price:0);
 if(base<=0){toast("这批没填单价，先在批次登记填价");return}
 var c=bkCfg();
 var isNear=st.key==="near";
 var price=isNear?bkR2(base*c.nearDisc/10):base;
 S.fastCart.push({key:uid("i"),dishId:d?d.id:"",name:x.item,
  price:price,origPrice:base,itemDisc:isNear?c.nearDisc:undefined,
  qty:1,bkBatchId:x.id,
  note:(st.key==="today"?"当日出炉批次":isNear?"临期批次 "+c.nearDisc+"折":"出炉批次")
   +" · 出炉 "+x.bakedAt,status:"new"});
 x.qty=Math.max(0,(x.qty||0)-1);
 if(x.qty<=0)x.status="已售完";
 save();closeModal();view="fast";render();
 toast(x.item+(isNear?" 临期 "+c.nearDisc+" 折 "+money(price):" "+money(price))+" 已加入收银")}

/* ---------- 收银屏装饰（左分类/中产品/右收银单） ---------- */
function bkSyncCartFlags(){
 /* 清空收银单后，定金/尾款“在收银”标记自动释放，可重新入单 */
 var cart=S.fastCart||[];
 bkData().reservations.forEach(function(r){
  if(r.depositInCart&&!cart.some(function(i){return i.bkResId===r.id&&i.bkKind==="deposit"}))
   r.depositInCart=false;
  if(r.tailInCart&&!cart.some(function(i){
    return (i.bkResId===r.id&&i.bkKind==="tail")||/尾款/.test(i.name)}))
   r.tailInCart=false})}
function bkDecorate(){
 document.body.classList.toggle("bk-on",bkOn());
 if(!bkOn())return;
 bkIsolate();
 if(typeof view==="undefined")return;
 if(view==="bakery"){bkBakeryDecorate();return}
 if(view!=="fast")return;
 bkSyncCartFlags();
 document.querySelectorAll('[data-act="fast-type"],[data-act="fast-call-open"]')
  .forEach(function(b){bkHideEl(b)});
 var main=document.querySelector("#view .order-main");
 if(main&&!main.querySelector(".bk-topbar")){
  var bar=document.createElement("div");
  bar.className="bk-topbar";
  bar.innerHTML='<input id="bk-plu" class="grow" autocomplete="off" inputmode="numeric"'
   +' placeholder="输 PLU / 产品名回车（称重散装弹手动输重）" aria-label="PLU输入">'
   +'<button class="btn pri big" data-bk-act="plu-go">PLU入单</button>'
   +'<button class="btn big" data-bk-act="cake-open">生日蛋糕预订</button>'
   +'<button class="btn big" data-bk-act="bookings-open">预订取货'
   +(bkPending().length?"（"+bkPending().length+"）":"")+'</button>'
   +'<button class="btn big" data-bk-act="batch-open">出炉批次'
   +(bkNearBatches().length?" · 临期"+bkNearBatches().length:"")+'</button>'
   +'<span class="badge b-busy">电子秤未接通</span>'
   +'<span class="badge b-busy">价签打印机未接通</span>';
  main.insertBefore(bar,main.firstChild)}
 /* 分类/产品隔离 + 批次徽标 */
 var catReset=false;
 document.querySelectorAll('[data-act="fast-cat"]').forEach(function(b){
  var c=b.getAttribute("data-c");
  if(c&&c!=="全部"&&bkCatHidden(c)){bkHideEl(b);
   if(b.classList.contains("on"))catReset=true}});
 document.querySelectorAll('[data-act="add-fast"]').forEach(function(b){
  var d=dishById(b.getAttribute("data-id"));
  if(!d)return;
  if(bkCatHidden(d.cat)){bkHideEl(b);return}
  if(!b.querySelector(".bk-code")){
   var s=document.createElement("span");s.className="bk-code muted";
   var badge=bkDishBatchBadge(d);
   s.textContent=(d.weighed?"PLU "+(d.barcode||"未绑")+" · 称重散装"
     :(d.barcode?String(d.barcode):""))
    +(d.member!=null&&d.member<d.price?" · 会员 "+money(d.member):"")
    +(badge?" · "+badge:"");
   if(s.textContent)b.appendChild(s)}});
 if(catReset&&typeof fastCat!=="undefined"){fastCat="";render();return}
 var card=document.querySelector("#view .card.cart");
 if(!card||card.querySelector(".bk-mem"))return;
 /* 原 modeOps 烘焙面板与本层重复，藏原面板（数据共用不丢） */
 card.querySelectorAll("b").forEach(function(b){
  if(b.textContent.trim()==="烘焙 · 预订取货"&&b.parentElement
   &&b.parentElement.parentElement)bkHideEl(b.parentElement.parentElement)});
 var h3=card.querySelector("h3");
 var mem=document.createElement("div");mem.innerHTML=bkMemBarHtml();
 var memEl=mem.firstChild;
 if(h3&&h3.nextSibling)card.insertBefore(memEl,h3.nextSibling);
 else card.appendChild(memEl);
 var pair=bkPairHtml();
 if(pair){
  var pd=document.createElement("div");pd.innerHTML=pair;
  card.insertBefore(pd.firstChild,memEl.nextSibling)}
 /* 订单行：临期折扣/定金尾款标 */
 var rows=card.querySelectorAll(".cart-item");
 rows.forEach(function(row,i){
  var it=(S.fastCart||[])[i];if(!it)return;
  var nm=row.querySelector(".nm");if(!nm)return;
  if(it.itemDisc&&it.origPrice){
   var md=document.createElement("div");md.className="bk-disc";
   md.textContent="临期 "+it.itemDisc+" 折 · 原价 "+money(it.origPrice)
    +" → "+money(it.price);
   nm.appendChild(md)}});
 /* 底部：退单/预订/称重/批次 + 烘焙规则 */
 var c=bkCfg();
 var foot=document.createElement("div");foot.className="bk-foot";
 foot.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
  +'<button class="btn big" data-bk-act="return-open">退单 · 输单号</button>'
  +'<button class="btn big" data-bk-act="cake-open">生日蛋糕预订</button>'
  +'<button class="btn big" data-bk-act="bookings-open">预订取货'
  +(bkPending().length?"（"+bkPending().length+"）":"")+'</button>'
  +'<button class="btn big" data-bk-act="batch-open">出炉批次 · 临期折扣</button></div>'
  +'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">烘焙规则</summary>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px;align-items:center">'
  +'<label>临期判定（小时） <input id="bk-near-hours" type="number" min="1" value="'+c.nearHours+'" style="width:70px"></label>'
  +'<label>临期折扣（折） <input id="bk-near-disc" type="number" min="1" max="10" step="0.5" value="'+c.nearDisc+'" style="width:70px"></label>'
  +'<label>定金建议（%） <input id="bk-dep-pct" type="number" min="0" max="100" value="'+c.depositPct+'" style="width:70px"></label>'
  +'<button class="btn" data-bk-act="cfg-save">保存规则</button>'
  +'<button class="btn pri" data-bk-act="seed-open">一键套用烘焙分类</button></div>'
  +'<div class="muted" style="margin-top:6px">电子秤未接通（手动输重）· 价签打印机未接通 · KDS 未接通 · 真支付走现有结账通道</div>'
  +'</details>';
 card.appendChild(foot)}
/* 烘焙中心顶部面板：预订/批次总览（原中心表单保留在下方） */
function bkBakeryDecorate(){
 var viewEl=document.getElementById("view");
 if(!viewEl||viewEl.querySelector(".bk-panel"))return;
 var b=bkData();
 var todayRes=b.reservations.filter(function(r){
  return r.pickupDate===(typeof localToday==="function"?localToday():today())
   &&r.status!=="已取消"});
 var panel=document.createElement("div");
 panel.className="card bk-panel";
 panel.style.border="2px solid var(--primary)";
 panel.innerHTML='<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">'
  +'<b style="font-size:19px">烘焙预订取货 · 出炉批次</b>'
  +'<span class="badge b-res">今日取货 '+todayRes.length+' 单</span>'
  +'<span class="badge b-busy">待制作/待取货 '+bkPending().length+' 单</span>'
  +'<span class="badge b-busy">临期批次 '+bkNearBatches().length+' 批 · '+bkCfg().nearDisc+' 折</span>'
  +'<span class="badge b-busy">KDS 未接通</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-bk-act="cake-open">新建生日蛋糕预订</button>'
  +'<button class="btn big" data-bk-act="batch-open">出炉批次 · 临期折扣</button>'
  +'<button class="btn big" data-act="go" data-v="fast">去烘焙收银</button></div>'
  +(bkPending().length?bkPending().slice(0,5).map(bkResRowHtml).join("")
    :'<p class="muted">暂无待制作/待取货预订</p>');
 var title=viewEl.querySelector(".sec-title");
 if(title&&title.nextSibling)viewEl.insertBefore(panel,title.nextSibling);
 else viewEl.insertBefore(panel,viewEl.firstChild)}

/* ---------- 退单直达（只烘焙，输单号/手机号） ---------- */
function bkFindBills(q){
 q=String(q||"").trim();
 var todayBills=(S.bills||[]).filter(function(b){
  return billBizDate(b)===today()});
 if(!q)return todayBills.slice(0,8);
 var hit=(S.bills||[]).filter(function(b){
  return b.id===q||String(b.id).slice(-6)===q
   ||(b.memberPhone&&b.memberPhone===q)
   ||(b.seqNo!=null&&String(b.seqNo)===q)});
 if(hit.length)return hit.slice(0,8);
 return todayBills.filter(function(b){
  return String(b.id).indexOf(q)>=0
   ||(b.memberPhone||"").indexOf(q)>=0
   ||(b.memberName||"").indexOf(q)>=0}).slice(0,8)}
function bkBillRowsHtml(bills){
 if(!bills.length)return '<div class="muted">没找到账单，核对单号再查</div>';
 return bills.map(function(b){
  return '<div class="card" style="margin-top:10px"><div class="row" style="align-items:center">'
   +'<b>'+esc(b.id)+'</b><span class="muted">'+esc(b.time||"")+' · '
   +esc(b.method||"")+(b.memberName?" · "+esc(b.memberName):"")+'</span>'
   +'<span class="grow"></span><b class="money">'+money(b.paid)+'</b>'
   +(b.voided?'<span class="badge" style="background:#fee4e2;color:#b42318">已退单</span>':"")
   +'</div>'
   +(b.items||[]).map(function(i,idx){
     var dis=i.status==="returned"||isGiftItem(i)||b.voided;
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);align-items:center">'
      +'<span class="grow">'+esc(i.name)
      +(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
      +(i.status==="returned"?' <span class="muted">已退</span>':"")
      +'</span><span>x'+i.qty+'</span>'
      +'<span class="money" style="width:80px;text-align:right">'+money(i.price*i.qty)+'</span>'
      +(dis?"":'<button class="btn" data-bk-act="return-pick" data-id="'+b.id
        +'" data-idx="'+idx+'">退这件</button>')
      +'</div>'}).join("")
   +(b.voided?"":'<div class="row" style="margin-top:10px"><button class="btn danger big grow"'
     +' data-bk-act="return-all" data-id="'+b.id+'">整单退单</button></div>')
   +'</div>'}).join("")}
function bkReturnOpen(){
 showModal("<h2>退单 · 输单号</h2>"
  +'<div class="row"><input id="bk-ret-q" class="grow" autocomplete="off"'
  +' placeholder="单号 / 单号后6位 / 会员手机号" style="height:56px;font-size:20px">'
  +'<button class="btn pri big" data-bk-act="return-search">查找</button></div>'
  +'<label class="f" style="margin-top:10px"><span>退单原因</span>'
  +'<select id="bk-ret-reason">'
  +["客人取消","买错","质量","过期","蛋糕预订取消","其他"].map(function(r){
    return "<option>"+r+"</option>"}).join("")+'</select></label>'
  +'<div id="bkRetRes" style="margin-top:6px">'
  +bkBillRowsHtml(bkFindBills(""))+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
 var inp=document.getElementById("bk-ret-q");if(inp)inp.focus()}

/* ---------- 交班烘焙汇总 ---------- */
function bkSummary(){
 var bills=(S.bills||[]).filter(function(b){
  return b.ctx==="fast"&&billBizDate(b)===today()&&!b.voided});
 var items=0,weighed=0,drinks=0,memberOrders=0,amt=0;
 var deposit=0,tail=0,nearDiscAmt=0;
 bills.forEach(function(b){
  amt=bkR2(amt+(b.paid||0));
  if(b.memberId||b.memberPhone)memberOrders++;
  var r=b.bakery||{};
  items+=r.items!=null?r.items:bkCount(b.items||[]);
  weighed+=r.weighed!=null?r.weighed
   :bkItems(b.items||[]).filter(bkIsWeighedLine).length;
  drinks+=r.drinks!=null?r.drinks
   :bkItems(b.items||[]).filter(bkIsDrinkLine).length;
  deposit=bkR2(deposit+(r.deposit!=null?r.deposit:bkCakeLineAmt(b.items||[],"deposit")));
  tail=bkR2(tail+(r.tail!=null?r.tail:bkCakeLineAmt(b.items||[],"tail")));
  nearDiscAmt=bkR2(nearDiscAmt+(r.nearDiscAmt||0))});
 var returns=(S.bills||[]).filter(function(b){
  return billBizDate(b)===today()&&(b.voided||(b.refundAmt||0)>0)});
 var todayStr=(typeof localToday==="function"?localToday():today());
 return{orders:bills.length,amt:amt,items:items,weighed:weighed,
  drinks:drinks,memberOrders:memberOrders,
  deposit:deposit,tail:tail,nearDiscAmt:nearDiscAmt,
  bookingsToday:bkData().reservations.filter(function(r){
   return r.pickupDate===todayStr&&r.status!=="已取消"}).length,
  pending:bkPending().length,
  nearBatches:bkNearBatches().length,
  returns:returns.length,
  returnAmt:bkR2(returns.reduce(function(s,b){return s+(b.refundAmt||b.voidedAmt||0)},0)),
  holds:(S.holds||[]).length}}
function bkSummaryHtml(){
 var s=bkSummary();
 function row(a,b){return '<div class="cc-row"><span>'+a+'</span><b>'+b+'</b></div>'}
 return '<div class="card bk-summary" style="margin:10px 0"><h3 style="margin:0 0 8px">烘焙交班检查</h3>'
  +row("烘焙 "+s.orders+" 单 · "+s.items+" 件",money(s.amt))
  +row("称重散装 "+s.weighed+" 件 · 现做饮品 "+s.drinks+" 杯","")
  +row("蛋糕定金已收",money(s.deposit))
  +row("蛋糕尾款已收",money(s.tail))
  +row("今日取货 "+s.bookingsToday+" 单 · 待制作/待取货 "+s.pending+" 单",
   s.pending?'<span style="color:#b42318">交班交代</span>':"无")
  +row("临期批次 "+s.nearBatches+" 批 · 临期折扣让利",money(s.nearDiscAmt))
  +row("会员单 "+s.memberOrders+" 单 · 退单 "+s.returns+" 单",money(s.returnAmt))
  +row("挂单 "+s.holds+" 单",s.holds?'<span style="color:#b42318">交班前确认</span>':"无")
  +'</div>'}

