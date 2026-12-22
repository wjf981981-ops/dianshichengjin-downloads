function stk2ExpHtml(tab){
 var z=stk2Ensure();
 if(tab==="exp-set")return '<div class="card"><h3>报销设置</h3>'
  +'<div class="mp-form"><label class="f"><span>审批人</span><input id="s2-exp-approver" value="'
  +esc(z.expSet.approver||"")+'"></label>'
  +'<label class="f"><span>单笔限额（0不限）</span><input id="s2-exp-limit" type="number" step="1" value="'
  +(z.expSet.limit||0)+'"></label></div>'
  +'<div class="mp-row"><div class="mp-main">备用金余额</div><b>'+money(z.petty)+"</b></div>"
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-exp-set-save">保存报销设置</button></div></div>';
 if(tab==="exp-types")return '<div class="card"><h3>费用类型</h3>'
  +z.expTypes.map(function(t,i){
    return '<div class="row" style="margin-top:8px;gap:8px"><input class="s2-exp-type" data-i="'+i
     +'" value="'+esc(t)+'" style="width:220px">'
     +'<button class="btn" data-act="stk2-exp-type-save" data-id="'+i+'">保存</button>'
     +'<button class="mini red" data-act="stk2-exp-type-del" data-id="'+i+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:14px;gap:8px"><input id="s2-exp-type-new" placeholder="新费用类型" style="width:220px">'
  +'<button class="btn pri" data-act="stk2-exp-type-add">＋ 新增类型</button></div></div>';
 if(tab==="exp-list")return '<div class="card"><h3>新建报销单</h3>'
  +'<div class="mp-form"><label class="f"><span>报销人</span><input id="s2-exp-who" value="'
  +esc(loginPersonName()||"")+'"></label>'
  +'<label class="f"><span>费用类型</span><select id="s2-exp-kind">'
  +z.expTypes.map(function(t){return "<option>"+esc(t)+"</option>"}).join("")
  +'</select></label><label class="f"><span>金额</span><input id="s2-exp-amt" type="number" step="0.01"></label>'
  +'<label class="f"><span>事由</span><input id="s2-exp-note"></label></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-exp-save">提交报销单</button></div></div>'
  +stk2ExpList(z.expenses);
 if(tab==="exp-audit")return stk2ListHtml("报销单审核（待审 "
  +z.expenses.filter(function(x){return x.status==="待审核"}).length+"）",
  z.expenses.filter(function(x){return x.status==="待审核"}).map(function(x){
   return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
    +esc(x.who)+" "+esc(x.kind)+'<div class="muted">'+esc(x.time)+" "
    +esc(x.note||"")+"</div></div><b>"+money(x.amount)+"</b>"
    +'<button class="btn pri" data-act="stk2-exp-approve" data-id="'+x.id+'">审核通过</button>'
    +'<button class="mini red" data-act="stk2-exp-reject" data-id="'+x.id+'">退回</button></div>'}).join(""),
  "暂无待审报销单");
 if(tab==="exp-petty")return '<div class="card"><h3>备用金充值</h3>'
  +'<div class="mp-row"><div class="mp-main">备用金余额</div><b>'+money(z.petty)+"</b></div>"
  +'<label class="f"><span>充值金额</span><input id="s2-petty-amt" type="number" step="0.01"></label>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-petty-save">充值</button></div></div>'
  +stk2ListHtml("备用金流水",z.pettyLog.map(function(x){
    return '<div class="mp-row"><div class="mp-main">'+esc(x.time)+" "+esc(x.note||"")
     +"</div><b>"+money(x.amount)+"</b></div>"}).join(""));
 if(tab==="exp-detail")return '<div class="card"><h3>报销明细表</h3>'
  +'<div class="row"><button class="btn" data-act="stk2-exp-export">导出 Excel</button></div></div>'
  +stk2ExpList(z.expenses);
 return ""}
function stk2ExpList(list){
 return stk2ListHtml("报销单（"+list.length+"）",list.map(function(x){
  return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.no)+"</b> "
   +esc(x.who)+" "+esc(x.kind)+" "+esc(x.status)
   +'<div class="muted">'+esc(x.time)+" "+esc(x.note||"")+"</div></div><b>"
   +money(x.amount)+"</b></div>"}).join(""))}
function stk2MallHtml(tab){
 var z=stk2Ensure();
 if(tab==="mall-stores")return '<div class="card"><h3>商城门店</h3>'
  +'<div class="mp-form"><label class="f"><span>门店名</span><input id="s2-mall-name"></label>'
  +'<label class="f"><span>分组</span><select id="s2-mall-group">'
  +z.mallGroups.map(function(g){return "<option>"+esc(g)+"</option>"}).join("")
  +'</select></label><label class="f"><span>供应商</span><select id="s2-mall-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label></div><div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="stk2-mall-store-save">保存商城门店</button></div>'
  +'<p class="muted">本地设置已保存；商城真交易未接通。</p></div>'
  +stk2ListHtml("商城门店（"+z.mallStores.length+"）",z.mallStores.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.name)+"</b>"
     +'<div class="muted">'+esc(x.group)+" · "+esc(x.supplier)+"</div></div>"
     +'<button class="mini red" data-act="stk2-mall-store-del" data-id="'+x.id+'">删除</button></div>'}).join(""));
 if(tab==="mall-groups")return '<div class="card"><h3>商城门店分组</h3>'
  +z.mallGroups.map(function(g,i){
    return '<div class="row" style="margin-top:8px;gap:8px"><input class="s2-mall-g" data-i="'+i
     +'" value="'+esc(g)+'" style="width:220px">'
     +'<button class="btn" data-act="stk2-mall-group-save" data-id="'+i+'">保存</button>'
     +'<button class="mini red" data-act="stk2-mall-group-del" data-id="'+i+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:14px;gap:8px"><input id="s2-mall-g-new" placeholder="新分组" style="width:220px">'
  +'<button class="btn pri" data-act="stk2-mall-group-add">＋ 新增分组</button></div></div>';
 if(tab==="mall-imgs")return '<div class="card"><h3>供应商商城首页图片</h3>'
  +'<div class="mp-form"><label class="f"><span>标题</span><input id="s2-mall-img-title"></label>'
  +'<label class="f"><span>供应商</span><select id="s2-mall-img-sup">'
  +S.suppliers.map(function(x){return "<option>"+esc(x.name)+"</option>"}).join("")
  +'</select></label></div>'
  +'<label class="btn teal">上传图片<input type="file" id="stk2-mall-img-file" accept="image/*" style="display:none"></label>'
  +'<div id="s2-mall-img-prev" style="margin-top:12px"></div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="stk2-mall-img-save">保存图片</button></div>'
  +'<p class="muted">本地保存；商城真交易未接通。</p></div>'
  +stk2ListHtml("首页图片（"+z.mallImgs.length+"）",z.mallImgs.map(function(x){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.title||"图片")+"</b>"
     +'<div class="muted">'+esc(x.supplier)+"</div>"
     +(x.img?'<img src="'+x.img+'" style="max-width:220px;border-radius:8px">':"")
     +'</div><button class="mini red" data-act="stk2-mall-img-del" data-id="'+x.id+'">删除</button></div>'}).join(""));
 return ""}
function stk2ApplyDoc(tab,items,extra,note,tax){
 var cfg=STK2_DOCS[tab]||{name:tab,dir:1};
 var total=items.reduce(function(a,x){return a+x.qty*x.price},0);
 if(tax)total=total*(1-tax/100);
 var doc={id:uid("sd"),tab:tab,name:cfg.name,
  no:"KC"+localToday().replace(/-/g,"")+String(stk2Ensure().docs.length+1).padStart(3,"0"),
  time:localToday()+" "+nowT(),extra:extra||"",note:note||"",
  items:items,total:Math.round(total*100)/100,dir:cfg.dir};
 items.forEach(function(x){
  var inv=invByName(x.name);if(!inv)return;
  var amt=cfg.dir*x.qty*x.price;
  if(cfg.dir>0)invAdd(inv,x.qty,x.price>0?x.price:(inv.cost||0),inv.expire);
  else if(cfg.dir<0)amt=-invConsume(inv,x.qty);
  else if(tab==="inv-move"&&extra){
   var fromWh=inv.warehouse||"后厨仓",mvAlloc=[],mvAmt=null,mvFrom="";
   if(fromWh!==extra){
    mvAmt=invMoveWh(inv,fromWh,extra,x.qty,{alloc:mvAlloc});
    if(mvAmt!=null)mvFrom=fromWh;
    else{var whs=S.warehouses.filter(function(w){
      return w!==extra&&invWhQty(inv,w)>=x.qty});
     if(whs.length){mvAlloc=[];
      mvAmt=invMoveWh(inv,whs[0],extra,x.qty,{alloc:mvAlloc});
      if(mvAmt!=null)mvFrom=whs[0]}}}
   if(mvAmt!=null){x.batchAlloc=mvAlloc;x.fromWh=mvFrom;
    x.toWh=extra;amt=mvAmt}
   inv.warehouse=extra}
  stockLedgerAdd(cfg.name,inv,cfg.dir*x.qty,
   (extra?extra+" ":"")+(note||""),Math.round(amt*100)/100,
   {no:doc.no,docId:doc.id,batchAlloc:x.batchAlloc})});
 stk2Ensure().docs.unshift(doc);return doc}
function stockLockedBlock(){
 if(typeof stockPeriodLocked==="function"&&stockPeriodLocked(localToday())){
  toast("会计期已结账锁定，不能改单据；先反月结");return true}
 return false}
