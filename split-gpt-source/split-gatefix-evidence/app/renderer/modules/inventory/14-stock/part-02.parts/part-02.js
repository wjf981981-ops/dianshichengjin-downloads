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
