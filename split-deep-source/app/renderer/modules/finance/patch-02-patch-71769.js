/* 点食成金补丁层 patch-02-patch-71769.js（原 index.html 71769 行，须在主脚本后按序加载） */
/* ===== 全系统表格导出/打印补齐：每张数据表自动配「导出Excel」「打印」 =====
   已有导出/打印按钮的表不重复加；会员名单商家端不许导出（总后台专属），只给打印。
   导出=真xlsx（impDownloadXlsx）；打印=热敏自适应（80mm48列/58mm32列，列多改标签:值）走 enqueuePrint。 */
(function(){
var CSS='.tbl-xp-bar{display:inline-flex;gap:8px;justify-content:flex-end;margin:0 0 0 auto;flex:none;flex-wrap:nowrap}'
 +'.tbl-xp-bar button{padding:8px 16px;border-radius:10px;border:1.5px solid #c9a86a;white-space:nowrap;'
 +'background:#fffdf7;color:#5a4512;font-size:14px;cursor:pointer;font-weight:750}'
 +'.tbl-xp-bar button:hover{background:#f3e8cc}';
function clean(s){return String(s==null?"":s).replace(/\s+/g," ").trim()}
function cellText(td){
 var inp=td.querySelector("input,select,textarea");
 if(inp){if(inp.type==="checkbox")return inp.checked?"✓":"";
  if(inp.tagName==="SELECT")return clean(inp.options[inp.selectedIndex]?inp.options[inp.selectedIndex].text:"");
  return clean(inp.value)}
 var c=td.cloneNode(true);
 c.querySelectorAll("button,a.btn,.tbl-xp-bar").forEach(function(b){b.remove()});
 return clean(c.textContent)}
function tableRows(tb){
 var rows=[];
 tb.querySelectorAll("tr").forEach(function(tr){
  if(tr.closest("table")!==tb)return;
  var cells=[].slice.call(tr.children).filter(function(x){return /^(TD|TH)$/.test(x.tagName)});
  if(!cells.length)return;
  rows.push(cells.map(cellText))});
 /* 去掉「操作」列 */
 if(rows.length){var hi=rows[0].findIndex(function(h){return /^(操作|动作)$/.test(h)});
  if(hi>=0)rows=rows.map(function(r){return r.filter(function(_,i){return i!==hi})})}
 return rows.filter(function(r){return r.some(function(c){return c!==""})})}
function tableTitle(tb){
 /* 报表头标题最准（含RFM分群等子名），先取它 */
 var card0=tb.closest?tb.closest(".card"):null;
 if(card0){var rh=card0.querySelector(".rep-head b");
  if(rh&&(rh.compareDocumentPosition(tb)&4)){
   var rt=clean(rh.textContent).split("·").pop().trim();
   if(rt&&rt.length<=40)return rt}}
 /* 先取本表所在卡片标题，不被别的卡片/页面标题抢 */
 var card=tb.closest?tb.closest(".card"):null;
 if(card){var ch=card.querySelector(":scope > h3,:scope > .row > h3,:scope > .sec-title b,.rep-title");
  if(ch&&(ch.compareDocumentPosition(tb)&4)){
   var ct=clean(ch.textContent).replace(/[↑↓↕]+/g,"").trim();
   if(ct&&ct.length<=40)return ct}}
 var hs=document.querySelectorAll("h1,h2,h3,h4,.card-title,.rep-title,.sec-title");
 var best="";
 for(var i=0;i<hs.length;i++){if(!hs[i].getClientRects().length)continue;
  if(card&&!card.contains(hs[i]))continue;
  if(hs[i].compareDocumentPosition(tb)&4){var t=clean(hs[i].textContent).replace(/[↑↓↕]+/g,"").trim();
   if(t&&t.length<=30)best=t}}
 if(best)return best;
 var act=document.querySelector(".cat-sub.on,.cat-btn.on,.fold-cat-btn.on");
 if(act&&clean(act.textContent))return clean(act.textContent).slice(0,30);
 return "表格"}
function numify(v){
 if(typeof v!=="string")return v;
 var m=v.replace(/[¥￥,]/g,"").match(/^-?\d+(\.\d+)?$/);
 return m?parseFloat(v.replace(/[¥￥,]/g,"")):v}
function exportRows(rows,title){
 if(!rows.length){if(window.toast)toast("这张表没有数据");return}
 if(!rows.length){if(window.toast)toast("这张表没有数据");return}
 var store=(window.S&&S.store&&S.store.name)||"";
 var day=(window.today?today():new Date().toISOString().slice(0,10));
 var out=[[store],[title],["日期："+day]].concat(rows.map(function(r){return r.map(numify)}));
 impDownloadXlsx(out,title+"-"+day+".xlsx",title,{titleRows:3,headerRow:3});
 if(window.toast)toast(title+" 已导出 Excel（"+Math.max(0,rows.length-1)+" 行）")}
function exportTable(tb){exportRows(tableRows(tb),tableTitle(tb))}
function printRows(rows,title){
 if(!rows.length){if(window.toast)toast("这张表没有数据");return}
 var tc=(window.ensureTicketCfg?ensureTicketCfg("report"):null);
 var cols=(window.tkCols?tkCols(tc):48);
 var W=window.tkW||function(s){return String(s).length};
 var padR=window.tkPadR||function(s,w){s=String(s);while(s.length<w)s+=" ";return s};
 var padL=window.tkPadL||function(s,w){s=String(s);while(s.length<w)s=" "+s;return s};
 var center=window.tkCenter||function(s){return s};
 var wrap=window.tkWrap||function(s){return [String(s)]};
 var sep=new Array(cols+1).join("-");
 var store=(window.S&&S.store&&S.store.name)||"";
 var day=(window.today?today():new Date().toISOString().slice(0,10));
 var lines=[];
 if(store)lines.push(center(store,cols));
 lines.push(center(title,cols));
 lines.push("日期："+day);lines.push(sep);
 var head=rows[0],body=rows.slice(1),nCol=head.length;
 var maxCols=cols===32?4:5;
 if(nCol<=maxCols){
  var widths=head.map(function(h,i){
   var m=W(h);body.forEach(function(r){m=Math.max(m,W(r[i]||""))});
   return Math.min(m,Math.floor(cols/nCol)+6)});
  var tot=widths.reduce(function(a,b){return a+b},0);
  if(tot>cols)widths=widths.map(function(w){return Math.max(4,Math.floor(w*cols/tot))});
  function line(r){
   /* 长单元格换行续排，不截断 */
   var cells=r.map(function(c,i){
    var s=String(c==null?"":c);
    return W(s)>widths[i]?wrap(s,widths[i]):[s]});
   var n=Math.max.apply(null,cells.map(function(c){return c.length}).concat([1]));
   var out=[];
   for(var k=0;k<n;k++)out.push(cells.map(function(c,i){
    var s=c[k]||"";
    return k===0&&/^-?[\d¥￥.,%]+$/.test(s)?padL(s,widths[i]):padR(s,widths[i])}).join(""));
   return out}
  line(head).forEach(function(l){lines.push(l)});lines.push(sep);
  body.forEach(function(r){line(r).forEach(function(l){lines.push(l)})});
 }else{
  body.forEach(function(r,ri){
   if(ri)lines.push(sep);
   head.forEach(function(h,i){
    var v=String(r[i]==null?"":r[i]);if(!v)return;
    var kv=h+"："+v;
    if(W(kv)<=cols)lines.push(kv);
    else wrap(kv,cols).forEach(function(l){lines.push(l)})})});
 }
 lines.push(sep);
 lines.push("共 "+body.length+" 行");
 if(window.enqueuePrint){
  var job=enqueuePrint(title,lines.join("\n"),"前台","",{ticketType:"report"});
  if(window.toast)toast(title+" 已送打印"+(job&&job.printerName?"（"+job.printerName+"）":""));
 }else if(window.toast)toast("打印通道未就绪")}
function printTable(tb){printRows(tableRows(tb),tableTitle(tb))}
function nearbyBtns(tb){
 /* 只认同卡片内、表之前（标题行）的导出/打印按钮，
    别卡片/页面别处的按钮不算这张表已有 */
 var hasExp=false,hasPrn=false;
 var card=tb.closest?tb.closest(".card"):null;
 var scopes=[];
 if(card)scopes.push(card);
 else{var el=tb.closest(".tbl-wrap,.table-wrap,.rep-wrap")||tb;
  var sib=el.previousElementSibling;
  if(sib)scopes.push(sib)}
 scopes.forEach(function(scope){
  scope.querySelectorAll("button,a.btn").forEach(function(b){
   if(b.classList.contains("tbl-xp-btn"))return;
   if(tb.contains(b))return;
   if(card&&b.closest(".card")!==card)return;
   if(!(b.compareDocumentPosition(tb)&4))return;
   var t=clean(b.textContent);
   if(/^导出/.test(t)&&t.length<=12&&!/备份|模板/.test(t))hasExp=true;
   if(/^打印/.test(t)&&t.length<=10&&!/打印机|设置|测试|外卖单|小票/.test(t))hasPrn=true})});
 return {exp:hasExp,prn:hasPrn}}
function scan(){
 if(!document.getElementById("tbl-xp-css")){
  var st=document.createElement("style");st.id="tbl-xp-css";st.textContent=CSS;
  document.head.appendChild(st)}
 document.querySelectorAll("table:not([data-xp-done])").forEach(function(tb){
  if(tb.closest(".kb,.keyboard,#kb,.cal-grid,.mini-phone,.phone-preview,.mini2-phone")){
   tb.setAttribute("data-xp-done","1");return}
  var rows=tableRows(tb);
  /* 空表（只有表头）/单列表也配按钮；真空表先不标记，
     数据填入后 MutationObserver 重扫补上 */
  if(!rows.length||!rows[0]||!rows[0].length)return;
  if(rows.length===1&&!tb.querySelector("th"))return;
  tb.setAttribute("data-xp-done","1");
  var title=tableTitle(tb);
  /* 含会员手机号的表商家端禁止导出（只打印）：名单/RFM/消费排行/
     客户档案等，表头有手机号一律算 */
  var memberList=tb.classList.contains("mem-table")
   ||/会员名单|会员列表|会员查询|RFM|会员消费排行|客户档案|客户价值|客户风控|名下客户|生日会员|沉睡|标签人群|会员画像|会员信息/.test(title)
   ||rows[0].some(function(h){return /手机号|会员电话/.test(h)});
  var near=nearbyBtns(tb);
  var needExp=!near.exp&&!memberList,needPrn=!near.prn;
  tb.setAttribute("data-xp-title",title);
  tb.setAttribute("data-xp-added",(needExp?"导出":"")+(needPrn?"打印":"")||"已有");
  if(!needExp&&!needPrn)return;
  var bar=document.createElement("div");bar.className="tbl-xp-bar";
  if(needExp){var be=document.createElement("button");
   be.className="tbl-xp-btn";be.textContent="导出Excel";
   be.title="导出这张表为 Excel";be.setAttribute("data-xp-act","export");
   be.addEventListener("click",function(e){e.stopPropagation();exportTable(tb)});
   bar.appendChild(be)}
  if(needPrn){var bp=document.createElement("button");
   bp.className="tbl-xp-btn";bp.textContent="打印";
   bp.title="打印这张表（热敏自适应）";bp.setAttribute("data-xp-act","print");
   bp.addEventListener("click",function(e){e.stopPropagation();printTable(tb)});
   bar.appendChild(bp)}
  var wrapEl=tb.closest(".tbl-wrap,.table-wrap,.rep-wrap")||tb;
  var trow=card?card.querySelector(":scope > .row"):null;
  if(trow&&(trow.compareDocumentPosition(tb)&4)&&!trow.querySelector(".tbl-xp-bar")){
   trow.style.flexWrap="nowrap";trow.appendChild(bar)}
  else wrapEl.parentNode.insertBefore(bar,wrapEl)});
 scanDivLists()}
function divListRows(card){
 var rows=[["名称","详情"]];
 card.querySelectorAll(":scope .mp-row").forEach(function(r){
  if(r.closest(".card")!==card)return;
  var main=r.querySelector(".mp-main")||r;
  var b=main.querySelector("b");
  var name=b?clean(b.textContent):"";
  var c=main.cloneNode(true);
  c.querySelectorAll("button").forEach(function(x){x.remove()});
  var detail=clean(c.textContent);
  if(name&&detail.indexOf(name)===0)detail=detail.slice(name.length).trim();
  if(name||detail)rows.push([name,detail])});
 return rows}
function scanDivLists(){
 /* 非table的div列表：库存单据/成本卡/申购预警/外卖订单等整表导出+打印 */
 document.querySelectorAll(".card:not([data-xp-list-done])").forEach(function(card){
  var h=card.querySelector(":scope > h3,:scope > .row > h3");
  var title=h?clean(h.textContent).replace(/（\d+[^）]*）/g,"").trim():"";
  var isDl=card.id==="dlOrders";
  var isCost=card.id==="stkRecipe";
  if(!isDl&&!isCost&&!/申购预警|预估订货|申购单|采购单|入库单|出库单|库存单据|成本卡/.test(title))return;
  if(card.querySelector("table")){card.setAttribute("data-xp-list-done","1");return}
  var rows;
  if(isDl){
   rows=[["订单"]];
   card.querySelectorAll(":scope > .card").forEach(function(o){
    var c=o.cloneNode(true);
    c.querySelectorAll("button").forEach(function(x){x.remove()});
    var t=clean(c.textContent);if(t)rows.push([t])});
   if(rows.length<2)rows=[["订单"],["暂无订单"]];
  }else if(isCost){
   rows=[["菜品成本卡"]];
   card.querySelectorAll(".mp-row,.cc-row").forEach(function(r){
    var c=r.cloneNode(true);
    c.querySelectorAll("button,input,select").forEach(function(x){x.remove()});
    var t=clean(c.textContent);if(t)rows.push([t])});
   if(rows.length<2)return;
  }else{
   rows=divListRows(card);
   if(rows.length<2)rows=[["名称","详情"],["暂无数据",""]];
  }
  card.setAttribute("data-xp-list-done","1");
  card.setAttribute("data-xp-title",isDl?"外卖订单":isCost?"成本卡":title);
  var hasExp=false,hasPrn=false;
  card.querySelectorAll(":scope > .row button,:scope > h3 button").forEach(function(b){
   var t=clean(b.textContent);
   if(/^导出/.test(t))hasExp=true;
   if(/^打印/.test(t)&&!/外卖单|小票/.test(t))hasPrn=true});
  if(hasExp&&hasPrn)return;
  var bar=document.createElement("div");bar.className="tbl-xp-bar";
  var ttl=isDl?"外卖订单":isCost?"成本卡":title;
  if(!hasExp){var be=document.createElement("button");
   be.className="tbl-xp-btn";be.textContent="导出Excel";
   be.setAttribute("data-xp-act","export-list");
   be.addEventListener("click",function(e){e.stopPropagation();
    exportRows(isDl||isCost?rows:divListRows(card),ttl)});
   bar.appendChild(be)}
  if(!hasPrn){var bp=document.createElement("button");
   bp.className="tbl-xp-btn";bp.textContent="打印";
   bp.setAttribute("data-xp-act","print-list");
   bp.addEventListener("click",function(e){e.stopPropagation();
    printRows(isDl||isCost?rows:divListRows(card),ttl)});
   bar.appendChild(bp)}
  var anchor=h?(h.closest(".row")&&h.closest(".row").parentElement===card?h.closest(".row"):h):card.firstChild;
  if(anchor&&anchor.classList&&anchor.classList.contains("row")){
   anchor.style.flexWrap="nowrap";anchor.appendChild(bar)}
  else if(anchor&&anchor.nextSibling)card.insertBefore(bar,anchor.nextSibling);
  else card.appendChild(bar)})}
var timer=null;
function queue(){clearTimeout(timer);timer=setTimeout(function(){try{scan()}catch(e){}},250)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",queue);
else queue();
try{new MutationObserver(queue).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
window.__tblXpScan=scan;window.__tblXpExport=exportTable;window.__tblXpPrint=printTable;
})();
