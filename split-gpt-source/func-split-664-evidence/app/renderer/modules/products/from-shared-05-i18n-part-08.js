/* split-gpt products 抽取: 原 modules/shared/05-i18n/part-08.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function transferDishModal(){
 var t=curTable?tableById(curTable):null;
 if(t&&t.link)t=tableById(t.link);
 if(!t){toast("先选桌台");return}
 var items=(t.order||[]).map(function(it,i){return{it:it,i:i}})
  .filter(function(x){return x.it.status!=="returned"&&!x.it.tableware&&!x.it.buffet&&!x.it.buffetOver&&!x.it.tea&&!x.it.seasoning});
 if(!items.length){toast("本桌还没点菜，不能转菜");return}
 var targets=S.tables.filter(function(x){return x.id!==t.id&&!x.link&&x.status!=="reserved"});
 if(!targets.length){toast("没有可转到的桌台");return}
 window._splitTo=(targets.filter(function(x){return x.status==="busy"})[0]||targets[0]).id;
 showModal("<h2>转菜 · "+esc(tableLabel(t))+"</h2>"
  +'<label class="row" style="gap:8px;padding:8px 0;font-weight:700"><input type="checkbox" data-act="transfer-all">整桌转菜（全部菜品整份转走）</label>'
  +'<div class="muted" style="margin:8px 0">勾选要转走的菜，可改数量'
  +(cartSelKeys(t).length?'（已勾选：'+cartMixText(cartSelItems(t))+'）':'')
  +'。待下单直接转，已下单/已上菜转走会打转菜单告知后厨；已退菜不转</div>'
  +items.map(function(x){
    return '<div class="row" style="gap:8px;padding:6px 0;align-items:center">'
     +'<label class="row" style="gap:8px;flex:1"><input type="checkbox" class="transfer-item" data-i="'+x.i+'"'
     +(cartSelKeys(t).indexOf(x.it.key)>=0?" checked":"")+'>'
     +esc(x.it.name)+" ×"+x.it.qty+" "+money(x.it.price*x.it.qty)+' <span class="muted">'+cartStateText(x.it)+'</span></label>'
     +'<input type="number" class="transfer-qty" data-i="'+x.i+'" value="'+x.it.qty
     +'" min="1" max="'+x.it.qty+'" style="width:76px" aria-label="转菜数量"></div>'}).join("")
  +'<div class="muted" style="margin:10px 0 8px">点选转到的桌台</div>'
  +'<div class="grid-tables" style="max-height:30vh;overflow:auto">'
  +targets.map(function(x){return '<button class="table-card '+x.status
    +(window._splitTo===x.id?" sel picked":"")
    +'" data-act="split-to-card" data-id="'+x.id+'" style="min-height:80px">'
    +(window._splitTo===x.id?'<span class="tbl-picked-badge">✓ 已选</span>':"")
    +'<div class="tbl-head">'+shapeHtml(x)+'<b class="tbl-name">'+esc(x.name)+"</b></div>"
    +'<div class="tbl-body"><div class="muted">'+esc(x.area||"")+" · "+(x.status==="busy"?"营业中":"空闲")+"</div></div></button>"}).join("")
  +"</div>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="transfer-dish-do" data-id="'+t.id+'">确认转菜</button></div>')}
