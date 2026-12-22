function vOrder(t){
 syncPerPersonFees(t);
 var cats=S.cats.slice();if(cats.indexOf("全部")<0){var _ai=cats.indexOf("套餐");cats.splice(_ai>=0?_ai+1:cats.length,0,"全部")}
 var h=dualOrderBarHtml("biz")+'<div class="row" style="margin-bottom:12px"><button class="btn" data-act="back-tables">← 返回桌台</button>'
  +'<b style="font-size:21px">'+esc(tableLabel(t))+'</b>'
  +(linkMembers(t).length?'<span class="badge b-res">联台</span>':"")
  +'<span class="muted">'+t.people+"人 · 服务员 "+esc(t.waiter)+" · "+esc(t.openedAt)+" 开台"+(t.deposit?" · 押金 "+money(t.deposit):"")+"</span>"
  +'<button class="btn" data-act="table-people" data-id="'+t.id+'">修改人数</button>'
  +'<span class="grow"></span>'+fastCallBtnHtml()
  +'<button class="voice" id="voiceBtn" data-act="voice">AI语音点餐</button>'
  +'<button class="btn red" data-act="soldout-open">沽清</button>'
  +(S.settings.tempDish?'<button class="btn" data-act="temp-dish">＋ 临时菜 <small>Ctrl+N</small></button>':"")+"</div>"
 h+='<div class="orderwrap has-cart-rail"><div class="order-main">'
  +'<div class="row" style="margin-bottom:10px;flex-wrap:wrap;gap:10px;align-items:stretch">'
  +memBarHtml("table",t.memberId||"")
  +'<input id="dishSearch" class="dish-search-big" style="flex:1 1 0;min-width:0" placeholder="🔍 搜菜名 / 拼音字母" value="'+esc(dishQ)+'" oninput="dishSearchInput(this.value)">' 
  +'</div>'
  +'<div class="cats">'+cats.map(function(c){return '<button data-act="cat" data-c="'+esc(c)+'" class="'+(catF===c?"on":"")+'">'+esc(c)+(catF===c?" ▾":" ▸")+"</button>"}).join("")+"</div>"
  +dishGrid(catF,dishQ,"add-dish",t)+"</div>";
 var _railItem=null;
 if(cartOpenKey.indexOf("table:")===0){var _rk=cartOpenKey.slice(6);
  _railItem=(t.order||[]).filter(function(i){return i.key===_rk&&!cartFeeLine(i)})[0]||null}
 var _railOpsHtml="";
 if(_railItem){var _ri=_railItem,_tN=noteCount(_ri,"taste"),_mN=noteCount(_ri,"method");
  _railOpsHtml='<div class="cart-rail-dish" title="'+esc(_ri.name)+'">'+esc(_ri.name)+'</div>'
  +(tasteGroups().length?'<button class="btn" data-act="note" data-kind="taste" data-ctx="table" data-k="'+esc(_ri.key)
    +'" title="'+esc(_ri.note||"点开选口味")+'">口味'+(_tN?'<small>已选'+_tN+'项</small>':"")+'</button>':"")
  +'<button class="btn" data-act="note" data-kind="method" data-ctx="table" data-k="'+esc(_ri.key)
   +'" title="'+esc(_ri.note||"点开选做法，可自定义")+'">做法'+(_mN?'<small>已选'+_mN+'项</small>':"")+'</button>'
  +'<button class="btn" data-act="gift" title="赠菜 Ctrl+G" data-ctx="table" data-k="'+esc(_ri.key)+'">赠菜</button>'
  +'<button class="btn" data-act="item-qty" title="改数量 Ctrl+Q" data-ctx="table" data-k="'+esc(_ri.key)+'">改量</button>'
  +'<button class="btn" data-act="item-price" title="改价 Ctrl+Shift+J" data-ctx="table" data-k="'+esc(_ri.key)+'">改价</button>'
  +'<button class="btn" data-act="item-disc" title="单品折扣 Ctrl+Shift+D" data-ctx="table" data-k="'+esc(_ri.key)+'">单折</button>'
  +'<button class="btn" data-act="item-wait" title="等叫：后厨先别做，等叫起再做" data-ctx="table" data-k="'+esc(_ri.key)+'">'+(_ri.waitCall?"取消等叫":"等叫")+'</button>'
  +'<button class="btn" data-act="item-call" title="叫起 Ctrl+J" data-ctx="table" data-k="'+esc(_ri.key)+'">叫起</button>'
  +'<button class="btn" data-act="item-slow" title="缓上 Ctrl+Shift+H" data-ctx="table" data-k="'+esc(_ri.key)+'">缓上</button>'
  +'<div class="cart-rail-sep"></div>'}
 var _selN=cartSelKeys(t).length;
 var _selAll=(t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)}).length;
 h+='<div class="order-side"><div class="card cart"><div class="cart-scroll">'
  +'<div class="cart-sel-head"><h3>本桌订单</h3><span class="grow"></span>'
  +'<label class="cart-sel-all"><input type="checkbox" id="cartSelAll" onchange="cartSelAllToggle(this)"'
  +(_selAll>0&&_selN===_selAll?" checked":"")+(_selN>0&&_selN<_selAll?' data-partial="1"':"")
  +'>全选</label><span class="muted" id="cartSelCount">已选 '+_selN+' 道'+(_selN?'（'+cartMixText(cartSelItems(t))+'）':'')+'</span></div>'
  +cartHtml(t.order,"table")+modeOpsHtml("table",t)
  +'<div class="row" style="margin-top:12px"><span>合计</span><span class="grow"></span><span class="money" style="font-size:22px">'+money(orderTotal(t.order))+"</span></div>"
  +'<div class="row" style="margin-top:10px;gap:8px"><span>整单备注</span><input id="wholeNote" style="flex:1;min-width:0" placeholder="如 免辣 / 少盐 / 生日 / 打包" value="'+esc(t.wholeNote||"")+'" oninput="wholeNoteInput(this.value)"></div>'
  +'</div>'
  +'<div class="row order-main-actions" style="margin-top:12px"><button class="btn teal big grow" data-act="send-order">'+esc(btnLabel("sendOrder"))+'</button>'
  +'<button class="btn pri big grow checkout-main" data-act="checkout">'+esc(btnLabel("checkout"))+' <small>F4</small></button>'
  +'<button class="btn prebill big grow prebill-small" data-act="print-bill" title="预结单 Ctrl+P">预结单<small>Ctrl+P</small></button></div>'
  +'</div><div class="cart-rail-wrap"><div class="cart-rail">'
  +_railOpsHtml
  +'<button class="btn" data-act="transfer-dish">转菜</button>'
  +'<button class="btn" data-act="gift-list">赠菜</button>'
  +'<button class="btn red" data-act="return-all">整单退菜</button>'
  +'<button class="btn" data-act="hold-table">挂单<small>Ctrl+S</small></button>'
  +'<button class="btn red" data-act="return-list" title="退菜：选一道菜退掉">退菜</button>'
  +'<button class="btn" data-act="print-query">查询单</button>'
  +'<button class="btn" data-act="urge">催菜<small>Ctrl+U</small></button>'
  +'<button class="btn" data-act="pack-order" title="打包：勾选菜打包，没勾整桌打包，再点取消">打包</button>'
  +'<button class="btn" data-act="disc-order" title="折扣：勾选菜品单品打折">折扣</button>'
  +'<button class="btn" data-act="reprint-order" title="补打：可选补打后厨单、客看单">补打</button>'
  +'<button class="btn" data-act="table-wait" title="全单等叫：本桌菜后厨先别做，等叫起再做">'
  +((function(){var _e=(t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)&&!cartServed(i)});return _e.length&&_e.every(function(i){return i.waitCall})})()?"取消全单等叫":"全单等叫")+'</button>' 
  +'<button class="btn" data-act="move-table" title="转台 Ctrl+Shift+T · 合台 Ctrl+Shift+M">转台/并台<small>Ctrl+Shift+T</small></button>'
  +(linkMembers(t).length?'<button class="btn" data-act="unlink">解除联台</button>':"")
  +'</div><button class="btn cart-rail-more" data-act="cart-rail-more" data-id="'+t.id+'">更多</button></div></div></div>';
 return h+fastCallDrawerHtml();
}
function repairOrderKeys(order){if(!Array.isArray(order))return order;
 var seen={};order.forEach(function(i){if(!i||typeof i!=="object")return;
  if(!i.key||!/^[A-Za-z0-9_|\-]+$/.test(i.key)||seen[i.key])i.key=uid("i");seen[i.key]=1});return order}
function repairAllOrderKeys(){try{
 (S.tables||[]).forEach(function(t){repairOrderKeys(t.order)});
 repairOrderKeys(S.fastCart);
 (S.holds||[]).forEach(function(h){repairOrderKeys(h.items)});
 (S.reservations||[]).forEach(function(r){repairOrderKeys(r.preItems)});
}catch(e){}}
function addToOrder(order,d,qty,note,weight,spec,table){
 qty=qty||1;
 if(d.remainQty!=null){
  if(d.remainQty<=0){d.soldout=true;d.soldoutByQty=true;toast(d.name+" 已沽清");return}
  if(qty>d.remainQty){toast(d.name+" 只剩 "+d.remainQty+" 份");qty=d.remainQty}
  d.remainQty-=qty;if(d.remainQty<=0){d.remainQty=0;d.soldout=true;d.soldoutByQty=true}}
 var pcfg=ensurePriceCfg();
 if(pcfg.minQtyOn&&d.minQty>1&&qty<d.minQty)qty=d.minQty;
 if(table===undefined){var _ct=(typeof curTable!=="undefined"&&curTable)?tableById(curTable):null;
  table=(_ct&&order===_ct.order)?_ct:null}
 var pn=dishPriceNow(d,table);
 var unit=spec?spec.price:pn.price;
 var label=spec?spec.label:pn.label;
 var key=d.id+"|"+(note||"")+"|"+(weight||"")+"|"+(label||"");
 repairOrderKeys(order);
 var ex=order.filter(function(i){return i.dishId===d.id&&(i.note||"")===(note||"")
   &&(i.weight||0)===(weight||0)&&(i.priceLabel||"")===(label||"")&&i.status==="new"&&!isGiftItem(i)})[0];
 if(!ex&&order.some(function(i){return i.key===key}))key=key+"|"+uid("i");
 if(ex){
  var nq=ex.qty+qty;
  if(pcfg.maxQtyOn&&d.maxQty>0&&nq>d.maxQty){
   toast(d.name+" 每单限购 "+d.maxQty+" 份");nq=d.maxQty}
  ex.qty=nq;return}
 if(pcfg.maxQtyOn&&d.maxQty>0&&qty>d.maxQty){
  toast(d.name+" 每单限购 "+d.maxQty+" 份");qty=d.maxQty}
 order.push({key:key,dishId:d.id,
  name:d.name+(spec?"（"+spec.label+"）":"")+(weight?"（"+weight+"斤）":""),
  price:(spec&&spec.exactPrice)?unit:(weight?Math.round(unit*weight*100)/100:unit),
  basePrice:d.price,priceLabel:label||"",
  qty:qty,note:note||"",status:"new",weight:weight||0});
}
function specModal(d,ctx){
 var specs=[["小份",d.specSmall],["中份",d.specMid],["大份",d.specLarge]]
  .filter(function(x){return x[1]>0});
 showModal("<h2>"+esc(d.name)+" · 选规格</h2>"
  +'<div class="row" style="flex-wrap:wrap">'
  +specs.map(function(x){
    return '<button class="btn big grow" data-act="spec-add" data-id="'+d.id
     +'" data-ctx="'+ctx+'" data-label="'+x[0]+'" data-price="'+x[1]+'">'
     +x[0]+" "+money(x[1])+"</button>"}).join("")
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button></div>')}
/* ---------- 预订预点菜：和开台点菜同一套选菜，存到预订单上，到店自动带入 ---------- */
function selA(v,cur){return v===cur?" selected":""}
function preRes(){return preOrderCtx&&preOrderCtx.resId
 ?S.reservations.filter(function(r){return r.id===preOrderCtx.resId})[0]:null}
function parsePreOrderText(text){
 var items=[];
 String(text||"").split(/[、,，]/).forEach(function(part){
  part=part.trim();if(!part)return;
  var m=part.match(/^(.+?)(?:×|x|\*)(\d+)?$/i);
  var dname=m?m[1].trim():part,qty=m&&m[2]?parseInt(m[2],10):1;
  var dish=S.dishes.filter(function(d){return d.name===dname})[0];
  if(dish)addToOrder(items,dish,qty,"");
  else items.push({key:uid("pre"),dishId:"",name:dname,price:0,qty:qty,
   note:"菜单里没有这道菜",status:"new",weight:0})});
 return items}
function ensurePreItems(r){
 if(!Array.isArray(r.preItems))r.preItems=parsePreOrderText(r.preOrder);
 return r.preItems}
function preItems(){
 if(preOrderCtx&&!preOrderCtx.draft){var r=preRes();if(r)return ensurePreItems(r)}
 return rvDraftPre}
function preOrderText(items){
 return (items||[]).filter(function(i){return i.status!=="returned"})
  .map(function(i){return i.name.replace(/（[\d.]+斤）$/,"")+"×"+i.qty
   +(isGiftItem(i)?"（赠）":"")}).join("、")}
function syncPreOrder(r){
 if(!r)return;var items=ensurePreItems(r);
 r.preOrder=preOrderText(items);
 r.preAmount=Math.round(orderTotal(items)*100)/100}
function openPreOrder(resId,from){
 var r=S.reservations.filter(function(x){return x.id===resId})[0];if(!r)return;
 ensurePreItems(r);syncPreOrder(r);
 preOrderCtx={resId:resId,from:from||(view==="biz"?"biz":"reserve")};
 catF="全部";dishQ="";dishLimit=48;
 view="reserve";render();viewTop()}
/* 已预订桌台点开：不开台，先看预订信息和预点菜品，再选预点菜/到店开台/现在开台 */
function todayResOfTable(name){
 return resOfDay(localToday()).filter(function(r){return r.table===name})}
function reservedInfoModal(t,r){
 var list=r?[r]:(t?todayResOfTable(t.name):[]);
 var main=list[0]||null;
 var tname=t?t.name:(main?main.table:"");
 var head='<h2>'+esc(tname)+' <span class="badge b-free">空闲</span>'
  +' <span class="badge b-res">已预订</span></h2>';
 if(!main){
  showModal(head
   +'<p class="muted">这桌已设为预订，还没登记客人信息。登记后点开就能看预订信息、预点菜品。</p>'
   +'<div class="foot">'
   +(t?'<button class="btn" data-act="reserve" data-id="'+t.id+'">取消预订</button>'
      +'<button class="btn" data-act="open-now" data-id="'+t.id+'">现在开台</button>':"")
   +'<button class="btn" data-act="close">关闭</button>'
   +'<button class="btn pri big" data-act="reserve-register" data-name="'+esc(tname)+'">登记预订信息</button>'
   +'</div>');return}
 ensurePreItems(main);syncPreOrder(main);
 var items=ensurePreItems(main).filter(function(i){return i.status!=="returned"});
 var _dc=resCustOf(main);
 var _mine=S.reservations.filter(function(x){return x.sales===main.sales
   &&((main.phone&&x.phone===main.phone)||x.name===main.name)}).length;
 var info=[["门店",(S.store&&S.store.name)||"本店"],
  ["接单人",(main.sales||"小王")+" · "+(main.source||"电话")+" · 我接过ta "+_mine+" 单"],
  ["客人",main.name+" "+(main.gender||"")+(main.phone?" · "+main.phone:"")],
  ["客户标签",custTagLabel(_dc,main)],
  ["客户维护人",(_dc&&_dc.owner)||main.sales||"店长"],
  ["最近消费",custHistText(_dc,main)],
  ["到店时间",main.date+" "+main.time+" · "+main.people+"人 · "
   +(typeof marketNameAt==="function"?marketNameAt(main.time):"")],
  ["餐单类型 / 宴会",(main.menuType||"普通用餐")+" · "+(main.banquet||"散客")],
  ["已安排桌 / 摆台",tname+" · 摆台 "+(main.tableCount||1)+" 桌"],
  ["核餐 / 客到",(main.checkStatus==="已确认"?"核餐：已确认":"未核餐")
   +" · "+(main.guestArrived?"客已到":"未客到")],
  ["订金",main.deposit?money(main.deposit)+" · "+(main.depositStatus||"未收"):"未收"],
  ["餐标 / 预估",(main.people?money(Math.round((main.estAmount||0)/main.people))+"/人":"—")
   +" · 预估 "+(main.estAmount?money(main.estAmount):"—")]];
 if(main.unit||main.signUnit)info.push(["客户单位",(main.unit||main.signUnit)
   +(main.dept?" · "+main.dept:"")+(main.title?" · "+main.title:"")]);
 if(main.signUnit)info.push(["签单",main.signUnit+" · "+(main.signStatus||"")]);
 if(main.note)info.push(["备注",main.note]);
 var h=head+'<div class="info-grid">'
  +info.map(function(x){return '<div><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>'}).join("")
  +'</div><h3 style="margin:14px 0 8px">预点菜品'
  +(items.length?"（"+items.reduce(function(n,i){return n+i.qty},0)+" 份 · "+money(orderTotal(items))+"）":"")
  +'</h3>'
  +(items.length?items.map(function(i){
     return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow"><b>'+esc(i.name)+'</b> × '+i.qty
      +(isGiftItem(i)?' <span class="badge b-res">赠菜</span>':"")
      +(i.note?'<br><span class="muted">'+esc(i.note)+'</span>':"")+'</span>'
      +'<span class="money">'+money(i.price*i.qty)+'</span></div>'}).join("")
    :'<p class="muted">还没预点菜，点下面「预点菜」像开台一样选菜，到店自动带入这桌订单。</p>');
 if(list.length>1)h+='<h3 style="margin:14px 0 8px">这桌还有 '+ (list.length-1) +' 单预订</h3>'
  +list.slice(1).map(function(x){
    ensurePreItems(x);syncPreOrder(x);
    return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
     +'<span class="grow"><b>'+esc(x.time)+" "+esc(x.name)+'</b> '+x.people+'人'
     +(x.preOrder?'<br><span class="muted">预点菜 '+esc(x.preOrder)+" · "+money(x.preAmount)+'</span>':"")
     +'</span><button class="mini" data-act="reserve-info" data-id="'+x.id+'">看信息</button>'
     +'<button class="mini" data-act="reserve-preorder" data-id="'+x.id+'">预点菜</button></div>'}).join("");
 h+='<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:14px">'
  +(main.phone?'<a class="btn" href="tel:'+esc(main.phone)+'">📞 '+esc(main.phone)+'</a>':"")
  +'<button class="btn" data-act="reserve-sms" data-id="'+main.id+'">发短信（未接通·入队列）</button>'
  +(main.status==="待到店"&&main.checkStatus!=="已确认"
    ?'<button class="btn pri" data-act="res-check" data-id="'+main.id+'">核餐</button>':"")
  +'<button class="btn" data-act="res-custfile" data-id="'+main.id+'">客户档案</button>'
  +'<button class="btn" data-act="reserve-invite" data-id="'+main.id+'">邀请函</button>'
  +'<button class="btn" data-act="res-history" data-id="'+main.id+'">历史订单</button>'
  +'<button class="btn" data-act="res-edit-time" data-id="'+main.id+'">修改订单时间</button>'
  +'</div><div class="foot">'
  +(main.status==="待到店"&&!main.guestArrived
    ?'<button class="btn teal big" data-act="res-guest-arrive" data-id="'+main.id+'">客到</button>':"")
  +(main.status==="待到店"
    ?'<button class="btn danger" data-act="reserve-cancel" data-id="'+main.id+'">撤单</button>'
     +'<button class="btn" data-act="res-move-table" data-id="'+main.id+'">调桌</button>':"")
  +(t?'<button class="btn" data-act="open-now" data-id="'+t.id+'">现在开台</button>':"")
  +'<button class="btn" data-act="close">关闭</button>'
  +(main.date===localToday()
    ?'<button class="btn teal big" data-act="reserve-arrive" data-id="'+main.id+'">客人到店 · 开台</button>':"")
  +'<button class="btn pri big" data-act="reserve-preorder" data-id="'+main.id+'">'
  +(items.length?"继续预点菜":"预点菜")+'</button></div>';
 showModal(h,true,"res-info-modal")}
function captureRvForm(){
 if(!$("#rv-name"))return;
 rvDraftForm=Object.assign({},rvDraftForm||{},{name:$("#rv-name").value,phone:$("#rv-phone").value,
  date:$("#rv-date").value,time:$("#rv-time").value,people:$("#rv-people").value,
  table:$("#rv-table").value,banquet:$("#rv-banquet").value,source:$("#rv-source").value,
  sales:$("#rv-sales").value,deposit:$("#rv-deposit").value,
  depositStatus:$("#rv-deposit-status").value,est:$("#rv-est").value,
  sign:$("#rv-sign").value,note:$("#rv-note").value,
  gender:($("#rv-gender")||{}).value||"",unit:($("#rv-unit")||{}).value||"",
  dept:($("#rv-dept")||{}).value||"",title:($("#rv-title")||{}).value||"",
  custLevel:($("#rv-custlevel")||{}).value||"",menuType:($("#rv-menutype")||{}).value||"",
  tableCount:($("#rv-tablecount")||{}).value||"1"})}
function vPreOrder(){
 var draft=!!(preOrderCtx&&preOrderCtx.draft),r=draft?null:preRes();
 if(!draft&&!r){preOrderCtx=null;return vReserve()}
 var items=preItems();if(r)syncPreOrder(r);
 var f=rvDraftForm||{};
 var title=draft?"预点菜 · "+(f.table||"新预订"):"预点菜 · "+r.table+" "+r.name;
 var sub=draft?((f.date||resDate)+" "+(f.time||"")+" "+(f.people||"")+"人 · 选完回去点「添加预订」一起保存")
  :(r.date+" "+r.time+" "+r.people+"人 · "+(r.banquet||"散客")
   +(r.phone?" · "+r.phone:"")+(r.note?" · "+r.note:"")
   +" · 到店接待自动带入这桌订单");
 var cats=S.cats.slice();if(cats.indexOf("全部")<0){var _ai=cats.indexOf("套餐");cats.splice(_ai>=0?_ai+1:cats.length,0,"全部")}
 var h='<div class="row" style="margin-bottom:12px">'
  +'<button class="btn" data-act="pre-back">← 返回'
  +(preOrderCtx&&preOrderCtx.from==="biz"?"桌台":"预订")+'</button>'
  +'<b>'+esc(title)+"</b>"
  +'<span class="badge b-res">已预订</span>'
  +'<span class="muted">'+esc(sub)+"</span>"
  +'<span class="grow"></span><button class="voice" id="voiceBtn" data-act="voice" data-ctx="pre">AI语音点餐</button>'
  +(S.settings.tempDish?'<button class="btn" data-act="temp-dish" data-ctx="pre">＋ 临时菜</button>':"")+"</div>";
 h+='<div class="orderwrap"><div class="order-main">'
  +dishSearchUnitHtml("dish",dishQ,'<input id="dishSearch" class="grow dish-search-big" placeholder="🔍 搜菜名 / 拼音字母" value="'+esc(dishQ)+'" oninput="dishSearchInput(this.value)">','<button class="btn" data-act="search-dish">搜索</button>')
  +'<div class="cats">'+cats.map(function(c){return '<button data-act="cat" data-c="'+esc(c)+'" class="'+(catF===c?"on":"")+'">'+esc(c)+(catF===c?" ▾":" ▸")+"</button>"}).join("")+"</div>"
  +dishGrid(catF,dishQ,"add-pre",preMarketTable())+"</div>";
 h+='<div class="order-side"><div class="card cart"><h3>预点菜清单</h3>'+cartHtml(items,"pre")
  +'<div class="row" style="margin-top:12px"><span>预点菜合计</span><span class="grow"></span>'
  +'<span class="money" style="font-size:22px">'+money(orderTotal(items))+"</span></div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big grow" data-act="pre-back">'
  +(draft?"选好了，回去填预订":"保存预点菜")+"</button></div>"
  +'<div class="row" style="margin-top:10px">'
  +(items.length?'<button class="btn grow" data-act="pre-clear">清空预点菜</button>':"")
  +(r?'<button class="btn grow" data-act="pre-new-res">这桌再加一单预订</button>':"")
  +"</div></div></div></div>";
 return h}
/* 预订电话接口：来电显示弹屏，点接预订把号码姓名带进预订表单 */
function incomingCallModal(phone){
 ensureReserveCfg();
 var cust=phone?custByPhoneOrName(phone,""):null;
 var member=phone?(S.members||[]).filter(function(m){return m.phone===phone})[0]:null;
 var lab=custRiskLabel(cust);
 var pend=S.reservations.filter(function(r){return r.status==="待到店"
   &&((phone&&r.phone===phone)||(cust&&r.name===cust.name))})
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})[0];
 var lastRes=cust?S.reservations.filter(function(r){
   return r.name===cust.name||(cust.phone&&r.phone===cust.phone)})
  .sort(function(a,b){return a.date<b.date?1:-1})[0]:null;
 showModal('<h2>📞 来电显示 · 接预订</h2><div class="call-card">'
  +'<div class="info-grid">'
  +'<div><div class="l">来电号码</div><div class="v" style="font-size:22px">'+esc(phone||"未知号码")+"</div></div>"
  +'<div><div class="l">客户</div><div class="v">'+esc(cust?cust.name:member?member.name:"新客人")+"</div></div>"
  +(cust?'<div><div class="l">等级/归属</div><div class="v">'+esc(cust.level)+" · "+esc(cust.owner)+"</div></div>"
    +'<div><div class="l">信用/风控</div><div class="v">'+cust.credit+" 分 · "+lab[0]+"</div></div>"
    +'<div><div class="l">累计消费/到店</div><div class="v">'+money(cust.totalSpent)+" · "+cust.visitCount+" 次</div></div>"
    +'<div><div class="l">最近到店</div><div class="v">'+esc(cust.lastVisit||"—")+"</div></div>":"")
  +(member?'<div><div class="l">会员</div><div class="v">'+esc(member.level)+" · 余额 "+money(member.balance)+"</div></div>":"")
  +(pend?'<div><div class="l">待到店预订</div><div class="v">'+esc(pend.date)+" "+esc(pend.time)+" "
    +esc(pend.table)+" "+pend.people+"人</div></div>":"")
  +"</div>"
  +(cust?'<p class="muted">忌口：'+esc(cust.taboo||"—")+" · 偏好："+esc(cust.pref||"—")
    +(cust.company?" · 单位："+esc(cust.company):"")
    +(lastRes?"<br>最近预订："+esc(lastRes.date)+" "+esc(lastRes.time)+" "
      +esc(lastRes.table)+" "+esc(lastRes.banquet||"")+"（"+esc(lastRes.status)+"）":"")
    +(pend&&pend.preOrder?"<br>已预点菜："+esc(pend.preOrder)+" · "+money(pend.preAmount):"")
    +(lab[0]==="黑名单"?"<br><b>风控提示：黑名单客户，订座必须先收押金。</b>":"")
    +"</p>":'<p class="muted">新客人，接预订保存后自动建客户档案。</p>')
  +'<div class="foot"><button class="btn" data-act="close">挂断</button>'
  +'<button class="btn" data-act="call-miss" data-id="'+(cust?cust.id:"")+'" data-phone="'+esc(phone||"")+'">未接</button>'
  +(pend?'<button class="btn" data-act="reserve-preorder" data-id="'+pend.id+'">给已订桌预点菜</button>':"")
  +'<button class="btn pri big" data-act="call-book" data-id="'+(cust?cust.id:"")+'" data-phone="'+esc(phone||"")+'">接预订</button>'
  +"</div></div>")}
