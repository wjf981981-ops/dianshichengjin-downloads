function multiSummaryHtml(items,sel){
 if(!sel.length)return '<span class="multi-none">未选</span>';
 var labelOf=function(v){var it=items.filter(function(x){return x.v===v})[0];
  return it?it.t.split(" · ")[0]:v};
 var shown=sel.slice(0,8);
 return shown.map(function(v){return '<span class="multi-chip">'+esc(labelOf(v))
   +'<button type="button" data-v="'+esc(v)+'" title="去掉" '
   +'onclick="multiPickRemove(this)">×</button></span>'}).join("")
  +(sel.length>shown.length?'<span class="multi-none">等 '+sel.length+' 项</span>':"")}
function multiPickHtml(id,label,items,sel,hiddenHtml,wide,disabled,extraHtml){
 items=multiNormItems(items);sel=(sel||[]).map(String);
 sel.forEach(function(v){if(!items.some(function(x){return x.v===v}))
  items.push({v:v,t:v,g:"其他"})});
 if(!window._multiPick)window._multiPick={};
 window._multiPick[id]={label:label||"选择",items:items};
 return '<div class="f'+(wide?" wide":"")+' multi-field" data-multi-wrap="'+id+'">'
  +(label?'<span>'+esc(label)+'</span>':"")+(hiddenHtml||"")
  +'<div class="multi-row"><button type="button" class="btn multi-open" '
  +'onclick="openMultiPick(\''+escJs(id)+'\')"'+(disabled?" disabled":"")
  +'>选择（已选 <b data-multi-count>'+sel.length+'</b>）</button>'
  +'<div class="multi-summary" data-multi-summary>'
  +multiSummaryHtml(items,sel)+"</div></div>"+(extraHtml||"")+"</div>"}
function pickChecks(id,label,opts,cur,wide){
 var curList=String(cur==null?"":cur).split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
 var items=multiInferGroups(id,multiNormItems(opts));
 return multiPickHtml(id,label,items,curList,
  '<input type="hidden" id="'+id+'" value="'+esc(curList.join(","))+'">',wide)}
function multiWrapSel(wrap,id){
 var hid=document.getElementById(id);
 if(hid&&hid.type==="hidden")return String(hid.value||"")
  .split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
 if(!wrap)return [];
 return [].slice.call(wrap.querySelectorAll('input[type="checkbox"]:checked'))
  .map(function(c){return c.value})}
function multiSyncWrap(wrap,id,sel){
 var cfg=(window._multiPick||{})[id]||{items:[]};
 var hid=document.getElementById(id);
 if(hid&&hid.type==="hidden")hid.value=sel.join(",");
 if(wrap){wrap.querySelectorAll('input[type="checkbox"]').forEach(function(c){
   c.checked=sel.indexOf(c.value)>=0;
   c.dispatchEvent(new Event("change",{bubbles:true}))});
  var sum=wrap.querySelector("[data-multi-summary]");
  if(sum)sum.innerHTML=multiSummaryHtml(cfg.items,sel);
  var cnt=wrap.querySelector("[data-multi-count]");
  if(cnt)cnt.textContent=sel.length;
  wrap.querySelectorAll(".mk-dish-item").forEach(function(row){
   var c=row.querySelector(".mk-b-dish");
   row.style.display=c&&c.checked?"":"none"})}
 if(id==="tb-skip-custom"&&typeof tbPreviewRefresh==="function")tbPreviewRefresh()}
function multiPickRemove(btn){
 var wrap=btn.closest("[data-multi-wrap]");if(!wrap)return;
 var id=wrap.getAttribute("data-multi-wrap");
 var sel=multiWrapSel(wrap,id).filter(function(v){return v!==btn.getAttribute("data-v")});
 multiSyncWrap(wrap,id,sel)}
function multiPickGroups(cfg){var out=[];
 cfg.items.forEach(function(it){var g=it.g||"";
  if(g&&out.indexOf(g)<0)out.push(g)});return out}
function multiPickVisible(){
 var st=window._multiPickState,cfg=window._multiPick[st.id],q=st.q.trim().toLowerCase();
 return cfg.items.filter(function(it){
  if(q)return (it.t+" "+it.v+" "+(it.g||"")).toLowerCase().indexOf(q)>=0;
  if(st.group==="全部")return true;
  return (it.g||"")===st.group})}
function openMultiPick(id){
 var cfg=(window._multiPick||{})[id];if(!cfg)return;
 var wrap=document.querySelector('[data-multi-wrap="'+id+'"]');
 var groups=multiPickGroups(cfg);
 var sel={};multiWrapSel(wrap,id).forEach(function(v){sel[v]=1});
 window._multiPickState={id:id,q:"",sel:sel,
  group:groups.length?"":"全部"};
 var mask=document.createElement("div");mask.className="multi-mask";
 mask.id="multiPickMask";
 mask.innerHTML='<div class="multi-box" role="dialog" aria-label="'+esc(cfg.label)+'">'
  +"<h2>"+esc(cfg.label)+"</h2>"
  +'<div class="multi-tools"><input type="search" id="multiPickQ" '
  +'placeholder="搜名字" aria-label="搜名字" oninput="multiPickSearch(this.value)">'
  +'<button type="button" class="btn" onclick="multiPickAll(true)">整组全选</button>'
  +'<button type="button" class="btn" onclick="multiPickAll(false)">取消整组</button></div>'
  +'<div class="multi-cats" id="multiPickCats"></div>'
  +'<div class="multi-list" id="multiPickList"></div>'
  +'<div class="multi-foot"><span class="grow" id="multiPickCount"></span>'
  +'<button type="button" class="btn" onclick="multiPickClear()">清空</button>'
  +'<button type="button" class="btn" onclick="multiPickClose()">取消</button>'
  +'<button type="button" class="btn pri big" onclick="multiPickConfirm()">确定</button>'
  +"</div></div>";
 mask.addEventListener("click",function(e){if(e.target===mask)multiPickClose()});
 document.body.appendChild(mask);
 multiPickRender();
 var q=document.getElementById("multiPickQ");if(q)q.focus()}
function multiPickRender(){
 var st=window._multiPickState;if(!st)return;
 var cfg=window._multiPick[st.id],groups=multiPickGroups(cfg);
 var cats=document.getElementById("multiPickCats");
 if(cats){cats.innerHTML=groups.length
  ?groups.map(function(g){
    var n=cfg.items.filter(function(x){return (x.g||"")===g}).length;
    return '<button type="button" class="multi-cat'
     +(!st.q&&st.group===g?" on":"")+'" data-g="'+esc(g)
     +'" onclick="multiPickGroup(this.dataset.g)">'+esc(g)
     +"（"+n+"）"+(!st.q&&st.group===g?" ▾":" ▸")+"</button>"}).join(""):"";
  cats.style.display=groups.length?"":"none"}
 var rows=multiPickVisible(),list=document.getElementById("multiPickList");
 if(list)list.innerHTML=rows.length?rows.map(function(it){
   return '<label class="multi-item"><input type="checkbox" value="'
    +esc(it.v)+'"'+(st.sel[it.v]?" checked":"")
    +' onchange="multiPickToggle(this)"><span class="grow">'+esc(it.t)
    +"</span>"+(it.g&&st.q?'<span class="muted">'+esc(it.g)+"</span>":"")
    +"</label>"}).join("")
  :'<p class="muted" style="padding:14px">'+(st.q?"没有符合的":"点分类展开选")+'</p>';
 var cnt=document.getElementById("multiPickCount");
 if(cnt)cnt.textContent="已选 "+Object.keys(st.sel).length+" 项"}
function multiPickSearch(v){window._multiPickState.q=v;multiPickRender()}
function multiPickGroup(g){var st=window._multiPickState;
 st.group=(st.group===g?"":g);st.q="";var q=document.getElementById("multiPickQ");
 if(q)q.value="";multiPickRender()}
function multiPickMax(){var st=window._multiPickState;
 var m=/最多选(\d+)个/.exec(window._multiPick[st.id].label||"");
 return m?parseInt(m[1],10):0}
function multiPickToggle(el){var st=window._multiPickState;
 if(el.checked){var max=multiPickMax();
  if(max&&Object.keys(st.sel).length>=max){el.checked=false;
   toast("最多选 "+max+" 个");return}
  st.sel[el.value]=1}
 else delete st.sel[el.value];
 var cnt=document.getElementById("multiPickCount");
 if(cnt)cnt.textContent="已选 "+Object.keys(st.sel).length+" 项"}
function multiPickAll(on){var st=window._multiPickState,max=multiPickMax();
 multiPickVisible().forEach(function(it){
  if(on){if(!max||Object.keys(st.sel).length<max)st.sel[it.v]=1}
  else delete st.sel[it.v]});multiPickRender()}
function multiPickClear(){window._multiPickState.sel={};multiPickRender()}
function multiPickClose(){var m=document.getElementById("multiPickMask");
 if(m)m.remove();window._multiPickState=null}
function multiPickConfirm(){var st=window._multiPickState;if(!st)return;
 var cfg=window._multiPick[st.id];
 var sel=cfg.items.filter(function(it){return st.sel[it.v]})
  .map(function(it){return it.v});
 Object.keys(st.sel).forEach(function(v){
  if(sel.indexOf(v)<0)sel.push(v)});
 var wrap=document.querySelector('[data-multi-wrap="'+st.id+'"]');
 multiSyncWrap(wrap,st.id,sel);multiPickClose()}
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&document.getElementById("multiPickMask")){
  e.stopPropagation();multiPickClose()}},true);
