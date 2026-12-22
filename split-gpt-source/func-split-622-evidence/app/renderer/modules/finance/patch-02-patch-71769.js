/* 点食成金补丁层 patch-02-patch-71769.js（原 index.html 71769 行，须在主脚本后按序加载） */
/* ===== 全系统表格导出/打印补齐：每张数据表自动配「导出Excel」「打印」 =====
   已有导出/打印按钮的表不重复加；会员名单商家端不许导出（总后台专属），只给打印。
   导出=真xlsx（impDownloadXlsx）；打印=热敏自适应（80mm48列/58mm32列，列多改标签:值）走 enqueuePrint。 */
function __fsc103689(__fsL103687){
__fsL103687.card0=(__fsL103687.tb.closest?__fsL103687.tb.closest(".card"):null);
if(__fsL103687.card0){__fsL103687.rh=(__fsL103687.card0.querySelector(".rep-head b"));
  if(__fsL103687.rh&&(__fsL103687.rh.compareDocumentPosition(__fsL103687.tb)&4)){
   __fsL103687.rt=(__fsL103687.__up.clean(__fsL103687.rh.textContent).split("·").pop().trim());
   if(__fsL103687.rt&&__fsL103687.rt.length<=40)return {__r:1,v:(__fsL103687.rt)};}}
__fsL103687.card=(__fsL103687.tb.closest?__fsL103687.tb.closest(".card"):null);
if(__fsL103687.card){__fsL103687.ch=(__fsL103687.card.querySelector(":scope > h3,:scope > .row > h3,:scope > .sec-title b,.rep-title"));
  if(__fsL103687.ch&&(__fsL103687.ch.compareDocumentPosition(__fsL103687.tb)&4)){
   __fsL103687.ct=(__fsL103687.__up.clean(__fsL103687.ch.textContent).replace(/[↑↓↕]+/g,"").trim());
   if(__fsL103687.ct&&__fsL103687.ct.length<=40)return {__r:1,v:(__fsL103687.ct)};}}
__fsL103687.hs=(document.querySelectorAll("h1,h2,h3,h4,.card-title,.rep-title,.sec-title"));
__fsL103687.best=("");
}
function __fsc103690(__fsL103687){
for(__fsL103687.i=(0);__fsL103687.i<__fsL103687.hs.length;__fsL103687.i++){if(!__fsL103687.hs[__fsL103687.i].getClientRects().length)continue;
  if(__fsL103687.card&&!__fsL103687.card.contains(__fsL103687.hs[__fsL103687.i]))continue;
  if(__fsL103687.hs[__fsL103687.i].compareDocumentPosition(__fsL103687.tb)&4){__fsL103687.t=(__fsL103687.__up.clean(__fsL103687.hs[__fsL103687.i].textContent).replace(/[↑↓↕]+/g,"").trim());
   if(__fsL103687.t&&__fsL103687.t.length<=30)__fsL103687.best=__fsL103687.t}}
if(__fsL103687.best)return {__r:1,v:(__fsL103687.best)};
__fsL103687.act=(document.querySelector(".cat-sub.on,.cat-btn.on,.fold-cat-btn.on"));
if(__fsL103687.act&&__fsL103687.__up.clean(__fsL103687.act.textContent))return {__r:1,v:(__fsL103687.__up.clean(__fsL103687.act.textContent).slice(0,30))};
return {__r:1,v:("表格")};
}
function __fsd103688(Lup,__this,__args,tb){var __fsL103687={__up:Lup,__this:__this,__args:__args};__fsL103687.tb=tb;var __hs=[__fsc103689,__fsc103690];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103687);if(__o&&__o.__r)return __o.v}}
function __fsc103692(__fsL103687){
if(!__fsL103687.rows.length){if(window.toast)toast("这张表没有数据");return {__r:1,v:undefined};}
__fsL103687.tc=(window.ensureTicketCfg?ensureTicketCfg("report"):null);
__fsL103687.cols=(window.tkCols?tkCols(__fsL103687.tc):48);
__fsL103687.W=(window.tkW||function(s){return String(s).length});
__fsL103687.padR=(window.tkPadR||function(s,w){s=String(s);while(s.length<w)s+=" ";return s});
__fsL103687.padL=(window.tkPadL||function(s,w){s=String(s);while(s.length<w)s=" "+s;return s});
__fsL103687.center=(window.tkCenter||function(s){return s});
__fsL103687.wrap=(window.tkWrap||function(s){return [String(s)]});
__fsL103687.sep=(new Array(__fsL103687.cols+1).join("-"));
__fsL103687.store=((window.S&&S.store&&S.store.name)||"");
__fsL103687.day=(window.today?today():new Date().toISOString().slice(0,10));
__fsL103687.lines=([]);
}
function __fsc103693(__fsL103687){
if(__fsL103687.store)__fsL103687.lines.push(__fsL103687.center(__fsL103687.store,__fsL103687.cols));
__fsL103687.lines.push(__fsL103687.center(__fsL103687.title,__fsL103687.cols));
__fsL103687.lines.push("日期："+__fsL103687.day);
__fsL103687.lines.push(__fsL103687.sep);
__fsL103687.head=(__fsL103687.rows[0]);__fsL103687.body=(__fsL103687.rows.slice(1));__fsL103687.nCol=(__fsL103687.head.length);
__fsL103687.maxCols=(__fsL103687.cols===32?4:5);
if(__fsL103687.nCol<=__fsL103687.maxCols){
  __fsL103687.widths=(__fsL103687.head.map(function(h,i){
   var m=__fsL103687.W(h);__fsL103687.body.forEach(function(r){m=Math.max(m,__fsL103687.W(r[i]||""))});
   return Math.min(m,Math.floor(__fsL103687.cols/__fsL103687.nCol)+6)}));
  __fsL103687.tot=(__fsL103687.widths.reduce(function(a,b){return a+b},0));
  if(__fsL103687.tot>__fsL103687.cols)__fsL103687.widths=__fsL103687.widths.map(function(w){return Math.max(4,Math.floor(w*__fsL103687.cols/__fsL103687.tot))});
  function line(r){
   /* 长单元格换行续排，不截断 */
   var cells=r.map(function(c,i){
    var s=String(c==null?"":c);
    return __fsL103687.W(s)>__fsL103687.widths[i]?__fsL103687.wrap(s,__fsL103687.widths[i]):[s]});
   var n=Math.max.apply(null,cells.map(function(c){return c.length}).concat([1]));
   var out=[];
   for(__fsL103687.k=(0);__fsL103687.k<n;__fsL103687.k++)out.push(cells.map(function(c,i){
    var s=c[__fsL103687.k]||"";
    return __fsL103687.k===0&&/^-?[\d¥￥.,%]+$/.test(s)?__fsL103687.padL(s,__fsL103687.widths[i]):__fsL103687.padR(s,__fsL103687.widths[i])}).join(""));
   return out}
  line(__fsL103687.head).forEach(function(l){__fsL103687.lines.push(l)});__fsL103687.lines.push(__fsL103687.sep);
  __fsL103687.body.forEach(function(r){line(r).forEach(function(l){__fsL103687.lines.push(l)})});
 }else{
  __fsL103687.body.forEach(function(r,ri){
   if(ri)__fsL103687.lines.push(__fsL103687.sep);
   __fsL103687.head.forEach(function(h,i){
    var v=String(r[i]==null?"":r[i]);if(!v)return;
    var kv=h+"："+v;
    if(__fsL103687.W(kv)<=__fsL103687.cols)__fsL103687.lines.push(kv);
    else __fsL103687.wrap(kv,__fsL103687.cols).forEach(function(l){__fsL103687.lines.push(l)})})});
 }
__fsL103687.lines.push(__fsL103687.sep);
__fsL103687.lines.push("共 "+__fsL103687.body.length+" 行");
}
function __fsc103694(__fsL103687){
if(window.enqueuePrint){
  __fsL103687.job=(enqueuePrint(__fsL103687.title,__fsL103687.lines.join("\n"),"前台","",{ticketType:"report"}));
  if(window.toast)toast(__fsL103687.title+" 已送打印"+(__fsL103687.job&&__fsL103687.job.printerName?"（"+__fsL103687.job.printerName+"）":""));
 }else if(window.toast)toast("打印通道未就绪")
}
function __fsd103691(Lup,__this,__args,rows,title){var __fsL103687={__up:Lup,__this:__this,__args:__args};__fsL103687.rows=rows;__fsL103687.title=title;var __hs=[__fsc103692,__fsc103693,__fsc103694];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103687);if(__o&&__o.__r)return __o.v}}
function __fsc103696(__fsL103687){
__fsL103687.hasExp=(false);__fsL103687.hasPrn=(false);
__fsL103687.card=(__fsL103687.tb.closest?__fsL103687.tb.closest(".card"):null);
__fsL103687.scopes=([]);
if(__fsL103687.card)__fsL103687.scopes.push(__fsL103687.card);
 else{__fsL103687.el=(__fsL103687.tb.closest(".tbl-wrap,.table-wrap,.rep-wrap")||__fsL103687.tb);
  __fsL103687.sib=(__fsL103687.el.previousElementSibling);
  if(__fsL103687.sib)__fsL103687.scopes.push(__fsL103687.sib)}
}
function __fsc103697(__fsL103687){
__fsL103687.scopes.forEach(function(scope){
  scope.querySelectorAll("button,a.btn").forEach(function(b){
   if(b.classList.contains("tbl-xp-btn"))return;
   if(__fsL103687.tb.contains(b))return;
   if(__fsL103687.card&&b.closest(".card")!==__fsL103687.card)return;
   if(!(b.compareDocumentPosition(__fsL103687.tb)&4))return;
   var t=__fsL103687.__up.clean(b.textContent);
   if(/^导出/.test(t)&&t.length<=12&&!/备份|模板/.test(t))__fsL103687.hasExp=true;
   if(/^打印/.test(t)&&t.length<=10&&!/打印机|设置|测试|外卖单|小票/.test(t))__fsL103687.hasPrn=true})});
return {__r:1,v:({exp:__fsL103687.hasExp,prn:__fsL103687.hasPrn})};
}
function __fsd103695(Lup,__this,__args,tb){var __fsL103687={__up:Lup,__this:__this,__args:__args};__fsL103687.tb=tb;var __hs=[__fsc103696,__fsc103697];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103687);if(__o&&__o.__r)return __o.v}}
function __fsc103701(__fsL103687){
if(__fsL103687.tb.closest(".kb,.keyboard,#kb,.cal-grid,.mini-phone,.phone-preview,.mini2-phone")){
   __fsL103687.tb.setAttribute("data-xp-done","1");return {__r:1,v:undefined};}
__fsL103687.rows=(__fsL103687.__up.__up.tableRows(__fsL103687.tb));
if(!__fsL103687.rows.length||!__fsL103687.rows[0]||!__fsL103687.rows[0].length)return {__r:1,v:undefined};
if(__fsL103687.rows.length===1&&!__fsL103687.tb.querySelector("th"))return {__r:1,v:undefined};
__fsL103687.tb.setAttribute("data-xp-done","1");
__fsL103687.title=(__fsL103687.__up.__up.tableTitle(__fsL103687.tb));
__fsL103687.memberList=(__fsL103687.tb.classList.contains("mem-table")
   ||/会员名单|会员列表|会员查询|RFM|会员消费排行|客户档案|客户价值|客户风控|名下客户|生日会员|沉睡|标签人群|会员画像|会员信息/.test(__fsL103687.title)
   ||__fsL103687.rows[0].some(function(h){return /手机号|会员电话/.test(h)}));
__fsL103687.near=(__fsL103687.__up.__up.nearbyBtns(__fsL103687.tb));
__fsL103687.needExp=(!__fsL103687.near.exp&&!__fsL103687.memberList);__fsL103687.needPrn=(!__fsL103687.near.prn);
__fsL103687.tb.setAttribute("data-xp-title",__fsL103687.title);
__fsL103687.tb.setAttribute("data-xp-added",(__fsL103687.needExp?"导出":"")+(__fsL103687.needPrn?"打印":"")||"已有");
if(!__fsL103687.needExp&&!__fsL103687.needPrn)return {__r:1,v:undefined};
__fsL103687.bar=(document.createElement("div"));
__fsL103687.bar.className="tbl-xp-bar";
}
function __fsc103702(__fsL103687){
if(__fsL103687.needExp){__fsL103687.be=(document.createElement("button"));
   __fsL103687.be.className="tbl-xp-btn";__fsL103687.be.textContent="导出Excel";
   __fsL103687.be.title="导出这张表为 Excel";__fsL103687.be.setAttribute("data-xp-act","export");
   __fsL103687.be.addEventListener("click",function(e){e.stopPropagation();__fsL103687.__up.__up.exportTable(__fsL103687.tb)});
   __fsL103687.bar.appendChild(__fsL103687.be)}
if(__fsL103687.needPrn){__fsL103687.bp=(document.createElement("button"));
   __fsL103687.bp.className="tbl-xp-btn";__fsL103687.bp.textContent="打印";
   __fsL103687.bp.title="打印这张表（热敏自适应）";__fsL103687.bp.setAttribute("data-xp-act","print");
   __fsL103687.bp.addEventListener("click",function(e){e.stopPropagation();__fsL103687.__up.__up.printTable(__fsL103687.tb)});
   __fsL103687.bar.appendChild(__fsL103687.bp)}
__fsL103687.wrapEl=(__fsL103687.tb.closest(".tbl-wrap,.table-wrap,.rep-wrap")||__fsL103687.tb);
__fsL103687.trow=(card?card.querySelector(":scope > .row"):null);
if(__fsL103687.trow&&(__fsL103687.trow.compareDocumentPosition(__fsL103687.tb)&4)&&!__fsL103687.trow.querySelector(".tbl-xp-bar")){
   __fsL103687.trow.style.flexWrap="nowrap";__fsL103687.trow.appendChild(__fsL103687.bar)}
  else __fsL103687.wrapEl.parentNode.insertBefore(__fsL103687.bar,__fsL103687.wrapEl)
}
function __fsd103700(Lup,__this,__args,tb){var __fsL103687={__up:Lup,__this:__this,__args:__args};__fsL103687.tb=tb;var __hs=[__fsc103701,__fsc103702];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103687);if(__o&&__o.__r)return __o.v}}
function __fsp103699(__fsL103687){return (function (tb){return __fsd103700(__fsL103687,this,arguments,tb)})}
function __fsc103703(__fsL103687){
if(!document.getElementById("tbl-xp-css")){
  __fsL103687.st=(document.createElement("style"));__fsL103687.st.id="tbl-xp-css";__fsL103687.st.textContent=__fsL103687.__up.CSS;
  document.head.appendChild(__fsL103687.st)}
void((document.querySelectorAll("table:not([data-xp-done])")).forEach(__fsp103699(__fsL103687)));
__fsL103687.__up.scanDivLists()
}
function __fsd103698(Lup,__this,__args){var __fsL103687={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc103703];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103687);if(__o&&__o.__r)return __o.v}}
function __fsc103707(__fsL103687){
__fsL103687.h=(__fsL103687.card.querySelector(":scope > h3,:scope > .row > h3"));
__fsL103687.title=(__fsL103687.h?__fsL103687.__up.__up.clean(__fsL103687.h.textContent).replace(/（\d+[^）]*）/g,"").trim():"");
__fsL103687.isDl=(__fsL103687.card.id==="dlOrders");
__fsL103687.isCost=(__fsL103687.card.id==="stkRecipe");
if(!__fsL103687.isDl&&!__fsL103687.isCost&&!/申购预警|预估订货|申购单|采购单|入库单|出库单|库存单据|成本卡/.test(__fsL103687.title))return {__r:1,v:undefined};
if(__fsL103687.card.querySelector("table")){__fsL103687.card.setAttribute("data-xp-list-done","1");return {__r:1,v:undefined};}
__fsL103687.rows=__fsL103687.rows;
if(__fsL103687.isDl){
   __fsL103687.rows=[["订单"]];
   __fsL103687.card.querySelectorAll(":scope > .card").forEach(function(o){
    var c=o.cloneNode(true);
    c.querySelectorAll("button").forEach(function(x){x.remove()});
    var t=__fsL103687.__up.__up.clean(c.textContent);if(t)__fsL103687.rows.push([t])});
   if(__fsL103687.rows.length<2)__fsL103687.rows=[["订单"],["暂无订单"]];
  }else if(__fsL103687.isCost){
   __fsL103687.rows=[["菜品成本卡"]];
   __fsL103687.card.querySelectorAll(".mp-row,.cc-row").forEach(function(r){
    var c=r.cloneNode(true);
    c.querySelectorAll("button,input,select").forEach(function(x){x.remove()});
    var t=__fsL103687.__up.__up.clean(c.textContent);if(t)__fsL103687.rows.push([t])});
   if(__fsL103687.rows.length<2)return {__r:1,v:undefined};
  }else{
   __fsL103687.rows=__fsL103687.__up.__up.divListRows(__fsL103687.card);
   if(__fsL103687.rows.length<2)__fsL103687.rows=[["名称","详情"],["暂无数据",""]];
  }
__fsL103687.card.setAttribute("data-xp-list-done","1");
__fsL103687.card.setAttribute("data-xp-title",__fsL103687.isDl?"外卖订单":__fsL103687.isCost?"成本卡":__fsL103687.title);
__fsL103687.hasExp=(false);__fsL103687.hasPrn=(false);
}
function __fsc103708(__fsL103687){
__fsL103687.card.querySelectorAll(":scope > .row button,:scope > h3 button").forEach(function(b){
   var t=__fsL103687.__up.__up.clean(b.textContent);
   if(/^导出/.test(t))__fsL103687.hasExp=true;
   if(/^打印/.test(t)&&!/外卖单|小票/.test(t))__fsL103687.hasPrn=true});
if(__fsL103687.hasExp&&__fsL103687.hasPrn)return {__r:1,v:undefined};
__fsL103687.bar=(document.createElement("div"));
__fsL103687.bar.className="tbl-xp-bar";
__fsL103687.ttl=(__fsL103687.isDl?"外卖订单":__fsL103687.isCost?"成本卡":__fsL103687.title);
if(!__fsL103687.hasExp){__fsL103687.be=(document.createElement("button"));
   __fsL103687.be.className="tbl-xp-btn";__fsL103687.be.textContent="导出Excel";
   __fsL103687.be.setAttribute("data-xp-act","export-list");
   __fsL103687.be.addEventListener("click",function(e){e.stopPropagation();
    __fsL103687.__up.__up.exportRows(__fsL103687.isDl||__fsL103687.isCost?__fsL103687.rows:__fsL103687.__up.__up.divListRows(__fsL103687.card),__fsL103687.ttl)});
   __fsL103687.bar.appendChild(__fsL103687.be)}
if(!__fsL103687.hasPrn){__fsL103687.bp=(document.createElement("button"));
   __fsL103687.bp.className="tbl-xp-btn";__fsL103687.bp.textContent="打印";
   __fsL103687.bp.setAttribute("data-xp-act","print-list");
   __fsL103687.bp.addEventListener("click",function(e){e.stopPropagation();
    __fsL103687.__up.__up.printRows(__fsL103687.isDl||__fsL103687.isCost?__fsL103687.rows:__fsL103687.__up.__up.divListRows(__fsL103687.card),__fsL103687.ttl)});
   __fsL103687.bar.appendChild(__fsL103687.bp)}
__fsL103687.anchor=(__fsL103687.h?(__fsL103687.h.closest(".row")&&__fsL103687.h.closest(".row").parentElement===__fsL103687.card?__fsL103687.h.closest(".row"):__fsL103687.h):__fsL103687.card.firstChild);
}
function __fsc103709(__fsL103687){
if(__fsL103687.anchor&&__fsL103687.anchor.classList&&__fsL103687.anchor.classList.contains("row")){
   __fsL103687.anchor.style.flexWrap="nowrap";__fsL103687.anchor.appendChild(__fsL103687.bar)}
  else if(__fsL103687.anchor&&__fsL103687.anchor.nextSibling)__fsL103687.card.insertBefore(__fsL103687.bar,__fsL103687.anchor.nextSibling);
  else __fsL103687.card.appendChild(__fsL103687.bar)
}
function __fsd103706(Lup,__this,__args,card){var __fsL103687={__up:Lup,__this:__this,__args:__args};__fsL103687.card=card;var __hs=[__fsc103707,__fsc103708,__fsc103709];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103687);if(__o&&__o.__r)return __o.v}}
function __fsp103705(__fsL103687){return (function (card){return __fsd103706(__fsL103687,this,arguments,card)})}
function __fsc103710(__fsL103687){
void((document.querySelectorAll(".card:not([data-xp-list-done])")).forEach(__fsp103705(__fsL103687)));
}
function __fsd103704(Lup,__this,__args){var __fsL103687={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc103710];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103687);if(__o&&__o.__r)return __o.v}}
function __fsc103711(__fsL103687){
__fsL103687.clean=function clean(s){return String(s==null?"":s).replace(/\s+/g," ").trim()};
__fsL103687.cellText=function cellText(td){
 var inp=td.querySelector("input,select,textarea");
 if(inp){if(inp.type==="checkbox")return inp.checked?"✓":"";
  if(inp.tagName==="SELECT")return __fsL103687.clean(inp.options[inp.selectedIndex]?inp.options[inp.selectedIndex].text:"");
  return __fsL103687.clean(inp.value)}
 var c=td.cloneNode(true);
 c.querySelectorAll("button,a.btn,.tbl-xp-bar").forEach(function(b){b.remove()});
 return __fsL103687.clean(c.textContent)};
__fsL103687.tableRows=function tableRows(tb){
 var rows=[];
 tb.querySelectorAll("tr").forEach(function(tr){
  if(tr.closest("table")!==tb)return;
  var cells=[].slice.call(tr.children).filter(function(x){return /^(TD|TH)$/.test(x.tagName)});
  if(!cells.length)return;
  rows.push(cells.map(__fsL103687.cellText))});
 /* 去掉「操作」列 */
 if(rows.length){var hi=rows[0].findIndex(function(h){return /^(操作|动作)$/.test(h)});
  if(hi>=0)rows=rows.map(function(r){return r.filter(function(_,i){return i!==hi})})}
 return rows.filter(function(r){return r.some(function(c){return c!==""})})};
__fsL103687.tableTitle=function tableTitle(tb){return __fsd103688(__fsL103687,this,arguments,tb)};
__fsL103687.numify=function numify(v){
 if(typeof v!=="string")return v;
 var m=v.replace(/[¥￥,]/g,"").match(/^-?\d+(\.\d+)?$/);
 return m?parseFloat(v.replace(/[¥￥,]/g,"")):v};
}
function __fsc103712(__fsL103687){
__fsL103687.exportRows=function exportRows(rows,title){
 if(!rows.length){if(window.toast)toast("这张表没有数据");return}
 if(!rows.length){if(window.toast)toast("这张表没有数据");return}
 var store=(window.S&&S.store&&S.store.name)||"";
 var day=(window.today?today():new Date().toISOString().slice(0,10));
 var out=[[store],[title],["日期："+day]].concat(rows.map(function(r){return r.map(__fsL103687.numify)}));
 impDownloadXlsx(out,title+"-"+day+".xlsx",title,{titleRows:3,headerRow:3});
 if(window.toast)toast(title+" 已导出 Excel（"+Math.max(0,rows.length-1)+" 行）")};
__fsL103687.exportTable=function exportTable(tb){__fsL103687.exportRows(__fsL103687.tableRows(tb),__fsL103687.tableTitle(tb))};
__fsL103687.printRows=function printRows(rows,title){return __fsd103691(__fsL103687,this,arguments,rows,title)};
__fsL103687.printTable=function printTable(tb){__fsL103687.printRows(__fsL103687.tableRows(tb),__fsL103687.tableTitle(tb))};
__fsL103687.nearbyBtns=function nearbyBtns(tb){return __fsd103695(__fsL103687,this,arguments,tb)};
__fsL103687.scan=function scan(){return __fsd103698(__fsL103687,this,arguments)};
}
function __fsc103713(__fsL103687){
__fsL103687.divListRows=function divListRows(card){
 var rows=[["名称","详情"]];
 card.querySelectorAll(":scope .mp-row").forEach(function(r){
  if(r.closest(".card")!==card)return;
  var main=r.querySelector(".mp-main")||r;
  var b=main.querySelector("b");
  var name=b?__fsL103687.clean(b.textContent):"";
  var c=main.cloneNode(true);
  c.querySelectorAll("button").forEach(function(x){x.remove()});
  var detail=__fsL103687.clean(c.textContent);
  if(name&&detail.indexOf(name)===0)detail=detail.slice(name.length).trim();
  if(name||detail)rows.push([name,detail])});
 return rows};
__fsL103687.scanDivLists=function scanDivLists(){return __fsd103704(__fsL103687,this,arguments)};
__fsL103687.queue=function queue(){clearTimeout(__fsL103687.timer);__fsL103687.timer=setTimeout(function(){try{__fsL103687.scan()}catch(e){}},250)};
}
function __fsc103714(__fsL103687){
__fsL103687.CSS=('.tbl-xp-bar{display:inline-flex;gap:8px;justify-content:flex-end;margin:0 0 0 auto;flex:none;flex-wrap:nowrap}'
 +'.tbl-xp-bar button{padding:8px 16px;border-radius:10px;border:1.5px solid #c9a86a;white-space:nowrap;'
 +'background:#fffdf7;color:#5a4512;font-size:14px;cursor:pointer;font-weight:750}'
 +'.tbl-xp-bar button:hover{background:#f3e8cc}');
__fsL103687.timer=(null);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",__fsL103687.queue);
else __fsL103687.queue();
try{new MutationObserver(__fsL103687.queue).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
window.__tblXpScan=__fsL103687.scan;
window.__tblXpExport=__fsL103687.exportTable;
window.__tblXpPrint=__fsL103687.printTable;
}
(function (){var __fsL103687={__this:this,__args:arguments};var __hs=[__fsc103711,__fsc103712,__fsc103713,__fsc103714];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103687);if(__o&&__o.__r)return __o.v}})();
