function stk2ExtraOpts(kind){
 if(kind==="supplier")return S.suppliers.map(function(x){return x.name});
 if(kind==="dept")return S.stockDepts||[];
 if(kind==="warehouse")return S.warehouses||[];
 if(kind==="seller")return stk2Ensure().sellers.map(function(x){return x.name});
 if(kind==="store")return (S.storeAccounts||[]).map(function(x){
  return x.storeName||x.name}).filter(Boolean).concat(["其他门店"]);
 return []}
function stk2DocHtml(tab){
 var cfg=STK2_DOCS[tab],docs=stk2Ensure().docs.filter(function(d){
  return d.tab===tab});
 var h='<div class="card"><h3>'+cfg.name+'</h3>'
  +'<div class="mp-form">'
  +(cfg.extra?'<label class="f"><span>'+cfg.extraLabel+'</span><select id="s2-extra">'
   +stk2ExtraOpts(cfg.extra).map(function(x){
     return "<option>"+esc(x)+"</option>"}).join("")+"</select></label>":"")
  +(cfg.tax?'<label class="f"><span>扣税率%</span><input id="s2-tax" type="number" step="0.1" value="0"></label>':"")
  +'<label class="f"><span>备注</span><input id="s2-note"></label></div>'
  +stk2RowsHtml(window._stk2Pref&&window._stk2Pref.tab===tab
    ?window._stk2Pref.items:null)
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="stk2-doc-save" data-v="'+tab+'">保存并过账</button></div></div>';
 h+='<div class="card"><h3>'+cfg.name+'单据（'+docs.length+'）</h3>'
  +(docs.length?docs.map(function(d){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(d.no)+"</b> "
     +esc(d.time)+" "+esc(d.extra||"")
     +'<div class="muted">'+d.items.map(function(x){
       return esc(x.name)+" ×"+x.qty+esc(x.unit||"")}).join("、")
     +" · "+money(d.total)+(d.note?" · "+esc(d.note):"")+"</div></div>"
     +'<button class="mini red" data-act="stk2-doc-del" data-id="'+d.id+'">删除回滚</button></div>'}).join("")
   :'<p class="muted">暂无单据</p>')+"</div>";
 return h}
function stk2TplHtml(tab,title,key,applyAct){
 var tpls=stk2Ensure()[key];
 return '<div class="card"><h3>新建'+title+'</h3>'
  +'<label class="f"><span>模板名</span><input id="s2-tpl-name"></label>'
  +stk2RowsHtml(null)
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="stk2-tpl-save" data-v="'+key+'">保存模板</button></div></div>'
  +'<div class="card"><h3>'+title+'（'+tpls.length+'）</h3>'
  +(tpls.length?tpls.map(function(t){
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(t.name)+'</b>'
     +'<div class="muted">'+t.items.map(function(x){
       return esc(x.name)+" ×"+x.qty}).join("、")+"</div></div>"
     +'<button class="btn pri" data-act="'+applyAct+'" data-id="'+t.id+'">套用</button>'
     +'<button class="mini red" data-act="stk2-tpl-del" data-v="'+key+'" data-id="'+t.id+'">删除</button></div>'}).join("")
   :'<p class="muted">暂无模板</p>')+"</div>"}
function stk2ListHtml(title,rows,empty){
 return '<div class="card"><h3>'+title+"</h3>"
  +(rows||'<p class="muted">'+(empty||"暂无")+"</p>")+"</div>"}
