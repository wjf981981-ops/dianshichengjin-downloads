function spModalTransfer(){
 window._spRows=[{itemId:"i10",qty:1}];
 var sp=spEnsure();
 function whOpts(sel){return sp.warehouses.map(function(w){
  return '<option value="'+w.id+'"'+(w.id===sel?" selected":"")+">"+esc(w.name)+"</option>"}).join("")}
 showModal("<h2>库存调拨</h2>"
  +'<div class="cx-form"><label class="f"><span>调出仓库</span><select id="tr-from">'
  +whOpts("whs0")+'</select></label>'
  +'<label class="f"><span>调入仓库</span><select id="tr-to">'
  +whOpts(sp.warehouses.length>4?"whs1":"whc")+"</select></label></div>"
  +'<p class="muted" style="margin:12px 0 6px">调拨货品</p>'
  +'<div id="spRows">'+spRowsHtml("transfer")+"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="transfer-save">提交调拨单</button></div>',true)}
function spModalItem(){
 var sp=spEnsure();
 showModal("<h2>货品档案</h2>"
  +'<div class="cx-form">'
  +'<label class="f"><span>货品名称</span><input id="it-name" placeholder="如：牛腩"></label>'
  +'<label class="f"><span>规格</span><input id="it-spec" placeholder="如：整块 5斤"></label>'
  +'<label class="f"><span>单位</span><input id="it-unit" value="斤"></label>'
  +'<label class="f"><span>分类</span><input id="it-cat" value="肉类"></label>'
  +'<label class="f"><span>储存方式（冷链）</span><select id="it-cold">'
  +"<option>常温</option><option>冷藏</option><option>冷冻</option></select></label>"
  +'<label class="f"><span>保质期（天）</span><input type="number" id="it-shelf" value="30" min="1"></label>'
  +'<label class="f"><span>库存预警线</span><input type="number" id="it-warn" value="10" min="0"></label>'
  +'<label class="f"><span>供应商</span><select id="it-supplier">'
  +sp.suppliers.map(function(s){return '<option value="'+s.id+'">'+esc(s.name)+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>采购价</span><input type="number" id="it-price" value="10" min="0" step="any"></label>'
  +'<label class="f"><span>中央厨房半成品</span><select id="it-semi">'
  +'<option value="">否</option><option value="1">是</option></select></label>'
  +'<label class="f"><span>配方（每单位用量，半成品必填）</span><input id="it-recipe" placeholder="如：干辣椒:1.5,菜籽油:0.3"></label></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="item-save">保存货品</button></div>',true)}
function spModalWh(){
 showModal("<h2>新建仓库</h2>"
  +'<div class="cx-form"><label class="f"><span>仓库名称</span><input id="wh-name" placeholder="如：二店冷藏仓"></label>'
  +'<label class="f"><span>类型</span><select id="wh-kind">'
  +"<option>中央仓</option><option>冷藏仓</option><option>冷冻仓</option><option>门店仓</option></select></label>"
  +'<label class="f"><span>所属门店</span><select id="wh-store"><option>中央厨房</option>'
  +cxStores().map(function(s){return "<option>"+esc(s)+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>中央仓用途（生产配送按此仓）</span><select id="wh-central">'
  +'<option value="">不指定</option><option>常温</option><option>冷藏</option><option>冷冻</option></select></label></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="wh-save">保存仓库</button></div>',true)}
function spModalSupplier(s){
 s=s||{name:"",contact:"",phone:"",cat:"",license:"",foodLic:"",
  licExpire:spDateAdd(365),qualStatus:"待审核",terms:30,
  score:{ontime:90,quality:90,price:90,service:90}};
 showModal("<h2>"+(s.id?"供应商资质绩效":"新增供应商")+"</h2>"
  +'<div class="cx-form">'
  +'<label class="f"><span>供应商名称</span><input id="su-name" value="'+esc(s.name)+'"></label>'
  +'<label class="f"><span>联系人</span><input id="su-contact" value="'+esc(s.contact)+'"></label>'
  +'<label class="f"><span>电话</span><input id="su-phone" value="'+esc(s.phone)+'"></label>'
  +'<label class="f"><span>供应品类</span><input id="su-cat" value="'+esc(s.cat)+'"></label>'
  +'<label class="f"><span>营业执照号</span><input id="su-license" value="'+esc(s.license)+'"></label>'
  +'<label class="f"><span>食品经营许可证</span><input id="su-foodlic" value="'+esc(s.foodLic)+'"></label>'
  +'<label class="f"><span>证照到期日</span><input type="date" id="su-expire" value="'+esc(s.licExpire)+'"></label>'
  +'<label class="f"><span>账期（天）</span><input type="number" id="su-terms" value="'+s.terms+'" min="0"></label>'
  +'<label class="f"><span>绩效 · 准时率</span><input type="number" id="su-ontime" value="'+s.score.ontime+'" min="0" max="100"></label>'
  +'<label class="f"><span>绩效 · 合格率</span><input type="number" id="su-quality" value="'+s.score.quality+'" min="0" max="100"></label>'
  +'<label class="f"><span>绩效 · 价格</span><input type="number" id="su-price" value="'+s.score.price+'" min="0" max="100"></label>'
  +'<label class="f"><span>绩效 · 服务</span><input type="number" id="su-service" value="'+s.score.service+'" min="0" max="100"></label>'
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="supplier-save" data-v="'+(s.id||"")+'">保存供应商</button></div>',true)}
function spOrderById(id){return spEnsure().orders.filter(function(o){return o.id===id})[0]}
function spModalShip(o){
 var cold=o.items.some(function(x){return spItem(x.itemId).cold!=="常温"});
 showModal("<h2>发车配送 · "+esc(o.store)+"</h2>"
  +'<p class="muted">'+o.items.map(function(x){var i=spItem(x.itemId);
    var have=spStock(x.itemId,spCentralWh(i));
    return esc(i.name)+" 订 "+x.qty+esc(i.unit)+" · 中央仓可用 "+have+esc(i.unit)
     +(have<x.qty?"（不足，按实际发车量）":"")}).join("<br>")+"</p>"
  +'<div class="cx-form"><label class="f"><span>司机</span><input id="sh-driver" value="刘师傅"></label>'
  +'<label class="f"><span>车辆</span><input id="sh-vehicle" value="川C·冷链 8821"></label>'
  +(cold?'<label class="f"><span>车厢温度（冷链）</span><input id="sh-temp" value="3.2℃"></label>':"")
  +'</div><div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="order-ship-save" data-v="'+o.id+'">确认发车</button></div>',true)}
function spModalSign(o){
 showModal("<h2>门店签收 · "+esc(o.store)+"</h2>"
  +'<div class="cx-form">'
  +o.items.map(function(x,idx){var i=spItem(x.itemId);
    var sent=(x.sent===undefined||x.sent===null)?x.qty:x.sent;
    return '<label class="f"><span>'+esc(i.name)+' 实收（订 '+x.qty
     +' · 发车 '+sent+esc(i.unit)+'）</span>'
     +'<input type="number" id="sg-got-'+idx+'" value="'+sent
     +'" min="0" max="'+sent+'" step="any"></label>'}).join("")
  +'<label class="f"><span>短收差额去向</span><select id="sg-short-act">'
  +'<option value="pending">待查挂账（稍后处理）</option>'
  +'<option value="return">退回中央仓</option>'
  +'<option value="scrap">报损处理</option></select></label>'
  +'<label class="f"><span>签收人</span><input id="sg-by" placeholder="店长/收货人姓名"></label>'
  +'<label class="f"><span>差异说明（无差异留空）</span><input id="sg-diff" placeholder="如：蔬菜包少1包，已拍照"></label></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-sact="order-sign-save" data-v="'+o.id+'">确认签收入库</button></div>',true)}
function spModalTrack(o){
 showModal("<h2>物流跟踪 · "+esc(o.no)+"</h2>"
  +'<p class="muted">'+esc(o.store)+" · "+esc(spOrderItemsText(o))
  +(o.driver?"<br>司机 "+esc(o.driver)+" · "+esc(o.vehicle)
    +(o.temp?" · 车厢温度 "+esc(o.temp):""):"")+"</p>"
  +'<div style="border-left:3px solid var(--border);padding-left:16px;margin:14px 0">'
  +(o.timeline||[]).map(function(t){
    return '<div style="margin-bottom:10px"><b>'+esc(t.text)+'</b><br>'
     +'<span class="muted">'+esc(t.t)+"</span></div>"}).join("")+"</div>"
  +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true)}
