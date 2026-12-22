function __fsc107125(__fsL107092){
if(__fsL107092.__up.gapTab==="reorder"){var __fso107118=__fsc107117(__fsL107092);if(__fso107118&&(__fso107118.__r||__fso107118.__b||__fso107118.__c))return __fso107118;}else{var __fso107124=__fsc107123(__fsL107092);if(__fso107124&&(__fso107124.__r||__fso107124.__b||__fso107124.__c))return __fso107124;}
}
function __fsc107127(__fsL107092){
if(__fsL107092.__up.gapTab==="abc"){var __fso107116=__fsc107115(__fsL107092);if(__fso107116&&(__fso107116.__r||__fso107116.__b||__fso107116.__c))return __fso107116;}else{var __fso107126=__fsc107125(__fsL107092);if(__fso107126&&(__fso107126.__r||__fso107126.__b||__fso107126.__c))return __fso107126;}
}
function __fsc107129(__fsL107092){
if(__fsL107092.__up.gapTab==="fin"){var __fso107114=__fsc107112(__fsL107092);if(!__fso107114)__fso107114=__fsc107113(__fsL107092);if(__fso107114&&(__fso107114.__r||__fso107114.__b||__fso107114.__c))return __fso107114;}else{var __fso107128=__fsc107127(__fsL107092);if(__fso107128&&(__fso107128.__r||__fso107128.__b||__fso107128.__c))return __fso107128;}
}
function __fsc107131(__fsL107092){
if(__fsL107092.__up.gapTab==="piece"){var __fso107111=__fsc107110(__fsL107092);if(__fso107111&&(__fso107111.__r||__fso107111.__b||__fso107111.__c))return __fso107111;}else{var __fso107130=__fsc107129(__fsL107092);if(__fso107130&&(__fso107130.__r||__fso107130.__b||__fso107130.__c))return __fso107130;}
}
function __fsc107133(__fsL107092){
if(__fsL107092.__up.gapTab==="exch"){var __fso107109=__fsc107108(__fsL107092);if(__fso107109&&(__fso107109.__r||__fso107109.__b||__fso107109.__c))return __fso107109;}else{var __fso107132=__fsc107131(__fsL107092);if(__fso107132&&(__fso107132.__r||__fso107132.__b||__fso107132.__c))return __fso107132;}
}
function __fsc107135(__fsL107092){
if(__fsL107092.__up.gapTab==="sup"){var __fso107107=__fsc107106(__fsL107092);if(__fso107107&&(__fso107107.__r||__fso107107.__b||__fso107107.__c))return __fso107107;}else{var __fso107134=__fsc107133(__fsL107092);if(__fso107134&&(__fso107134.__r||__fso107134.__b||__fso107134.__c))return __fso107134;}
}
function __fsc107137(__fsL107092){
if(__fsL107092.__up.gapTab==="qc"){var __fso107105=__fsc107104(__fsL107092);if(__fso107105&&(__fso107105.__r||__fso107105.__b||__fso107105.__c))return __fso107105;}else{var __fso107136=__fsc107135(__fsL107092);if(__fso107136&&(__fso107136.__r||__fso107136.__b||__fso107136.__c))return __fso107136;}
}
function __fsc107139(__fsL107092){
if(__fsL107092.__up.gapTab==="cert"){var __fso107103=__fsc107102(__fsL107092);if(__fso107103&&(__fso107103.__r||__fso107103.__b||__fso107103.__c))return __fso107103;}else{var __fso107138=__fsc107137(__fsL107092);if(__fso107138&&(__fso107138.__r||__fso107138.__b||__fso107138.__c))return __fso107138;}
}
function __fsc107141(__fsL107092){
if(__fsL107092.__up.gapTab==="cashin"){var __fso107101=__fsc107100(__fsL107092);if(__fso107101&&(__fso107101.__r||__fso107101.__b||__fso107101.__c))return __fso107101;}else{var __fso107140=__fsc107139(__fsL107092);if(__fso107140&&(__fso107140.__r||__fso107140.__b||__fso107140.__c))return __fso107140;}
}
function __fsc107143(__fsL107092){
if(__fsL107092.__up.gapTab==="patrol"){var __fso107099=__fsc107098(__fsL107092);if(__fso107099&&(__fso107099.__r||__fso107099.__b||__fso107099.__c))return __fso107099;}else{var __fso107142=__fsc107141(__fsL107092);if(__fso107142&&(__fso107142.__r||__fso107142.__b||__fso107142.__c))return __fso107142;}
}
function __fsc107145(__fsL107092){
if(__fsL107092.__up.gapTab==="deposit"){var __fso107097=__fsc107096(__fsL107092);if(__fso107097&&(__fso107097.__r||__fso107097.__b||__fso107097.__c))return __fso107097;}else{var __fso107144=__fsc107143(__fsL107092);if(__fso107144&&(__fso107144.__r||__fso107144.__b||__fso107144.__c))return __fso107144;}
}
function __fsc107147(__fsL107092){
__fsL107092.g=(__fsL107092.__up.G());__fsL107092.c=(__fsL107092.g.cfg);
__fsL107092.tabs=([["cfg","茶位·调料·时价·自助餐"],["deposit","预订订金"],["patrol","巡店"],["cashin","缴款"],["cert","证件到期"],["qc","质检·食品安全"],["sup","供应商评价"],["exch","换货"],["piece","计件薪酬"],["fin","账龄·负债"],["abc","ABC菜单工程"],["reorder","智能订货"],["wait","等位·超时提醒"],["limit","权限额度"],["area","区域可售·做法沽清"]]);
__fsL107092._only=(__fsL107092.only&&__fsL107092.only.length?__fsL107092.only:null);__fsL107092._savedTab=(__fsL107092.__up.gapTab);
if(__fsL107092._only){__fsL107092.tabs=__fsL107092.tabs.filter(function(t){return __fsL107092._only.indexOf(t[0])>=0});if(__fsL107092._only.indexOf(__fsL107092.__up.gapTab)<0)__fsL107092.__up.gapTab=__fsL107092._only[0]}
__fsL107092.h=('<div class="card" id="gapPanel'+(__fsL107092._only?"-"+__fsL107092.__up.gapTab:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(__fsL107092._only?__fsL107092.tabs.map(function(t){return t[1]}).join(" · "):"经营补全")+'</b></div>'
  +(__fsL107092._only&&__fsL107092.tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+__fsL107092.tabs.map(function(t){
   return '<button class="btn'+(__fsL107092.__up.gapTab===t[0]?" pri":"")+'" data-gapact="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>'));
}
function __fsc107148(__fsL107092){
if(__fsL107092.__up.gapTab==="cfg"){var __fso107095=__fsc107094(__fsL107092);if(__fso107095&&(__fso107095.__r||__fso107095.__b||__fso107095.__c))return __fso107095;}else{var __fso107146=__fsc107145(__fsL107092);if(__fso107146&&(__fso107146.__r||__fso107146.__b||__fso107146.__c))return __fso107146;}
__fsL107092._out=(__fsL107092.h+"</div>");
__fsL107092.__up.gapTab=__fsL107092._savedTab;
return {__r:1,v:(__fsL107092._out)};
}
function __fsd107093(Lup,__this,__args,only){var __fsL107092={__up:Lup,__this:__this,__args:__args};__fsL107092.only=only;var __hs=[__fsc107147,__fsc107148];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107092);if(__o&&__o.__r)return __o.v}}
function __fsc107149(__fsL107092){
__fsL107092.G=function G(){if(!S.gap)S.gap={};var g=S.gap;
 g.cfg=g.cfg||{teaOn:false,teaPrice:3,seasoningOn:false,seasoningPrice:10,marketPriceNote:"",waitEstPer:8,waitTimeoutMin:30,waitTimeoutCoupon:"",tableTimeoutMin:120,dishTimeoutMin:20,buffetPrice:98,buffetMinutes:120,buffetOverPer30:20};
 ["deposits","patrols","cashins","certs","qc","foodsafe","supEval","exchanges","piece","shareTables","methodSoldout"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.limits=g.limits||{};g.areaDish=g.areaDish||{};return g};
__fsL107092.gv=function gv(id){var e=document.getElementById(id);return e?e.value.trim():""};
__fsL107092.gn=function gn(id){return parseFloat(__fsL107092.gv(id))||0};
__fsL107092.row=function row(cells){return "<tr>"+cells.map(function(c){return "<td>"+c+"</td>"}).join("")+"</tr>"};
__fsL107092.tbl=function tbl(head,rows){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+head.map(function(h){return "<th>"+h+"</th>"}).join("")+"</tr></thead><tbody>"+(rows||__fsL107092.row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"};
__fsL107092.delBtn=function delBtn(k,i){return '<button class="btn mini danger" data-gapact="del" data-k="'+k+'" data-i="'+i+'">删</button>'};
__fsL107092.inp=function inp(id,ph,type,val){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" value="'+esc(val==null?"":val)+'" style="min-height:44px">'};
__fsL107092.gapHtml=function gapHtml(only){return __fsd107093(__fsL107092,this,arguments,only)};
}
function __fsc107152(__fsL107092){
__fsL107092.el=(__fsL107092.e.target.closest("[data-gapact]"));
if(!__fsL107092.el)return {__r:1,v:undefined};
__fsL107092.e.stopPropagation();
__fsL107092.act=(__fsL107092.el.getAttribute("data-gapact"));__fsL107092.g=(__fsL107092.__up.G());__fsL107092.today=(new Date().toISOString().slice(0,10));
if(__fsL107092.act==="tab"){__fsL107092.__up.gapTab=__fsL107092.el.getAttribute("data-v");render();return {__r:1,v:undefined};}
if(__fsL107092.act==="del"){__fsL107092.k=(__fsL107092.el.getAttribute("data-k"));__fsL107092.g[__fsL107092.k].splice(+__fsL107092.el.getAttribute("data-i"),1);save();render();return {__r:1,v:undefined};}
if(__fsL107092.act==="cfg-save"){__fsL107092.g.cfg.teaPrice=__fsL107092.__up.gn("gap-tea");__fsL107092.g.cfg.teaOn=document.getElementById("gap-teaon").checked;
   __fsL107092.g.cfg.seasoningPrice=__fsL107092.__up.gn("gap-seasoning");__fsL107092.g.cfg.seasoningOn=document.getElementById("gap-seasoningon").checked;
  __fsL107092.g.cfg.buffetPrice=__fsL107092.__up.gn("gap-buf");__fsL107092.g.cfg.buffetMinutes=__fsL107092.__up.gn("gap-bufmin");__fsL107092.g.cfg.buffetOverPer30=__fsL107092.__up.gn("gap-bufover");save();toast("已保存");return {__r:1,v:undefined};}
if(__fsL107092.act==="mp-add"){if(!__fsL107092.__up.gv("gap-mp-name"))return {__r:1,v:(toast("填菜名"))};
  __fsL107092.g.marketPrices=__fsL107092.g.marketPrices||[];__fsL107092.g.marketPrices.unshift({name:__fsL107092.__up.gv("gap-mp-name"),price:__fsL107092.__up.gn("gap-mp-price"),date:__fsL107092.today});save();render();return {__r:1,v:undefined};}
if(__fsL107092.act==="wait-save"){__fsL107092.g.cfg.waitEstPer=__fsL107092.__up.gn("gap-w-est");__fsL107092.g.cfg.waitTimeoutMin=__fsL107092.__up.gn("gap-w-to");
  __fsL107092.g.cfg.waitTimeoutCoupon=__fsL107092.__up.gv("gap-w-cpn");__fsL107092.g.cfg.tableTimeoutMin=__fsL107092.__up.gn("gap-t-to");__fsL107092.g.cfg.dishTimeoutMin=__fsL107092.__up.gn("gap-dish-to");save();toast("已保存");render();return {__r:1,v:undefined};}
if(__fsL107092.act==="limit-save"){["店长","收银","服务员","后厨","库管","财务","销售经理"].forEach(function(r){
  var _rv=document.getElementById("gap-lim-"+r+"-round");
  __fsL107092.g.limits[r]={free:__fsL107092.__up.gn("gap-lim-"+r+"-free"),disc:__fsL107092.__up.gn("gap-lim-"+r+"-disc"),
   discAmt:__fsL107092.__up.gn("gap-lim-"+r+"-discamt"),
   round:(_rv&&_rv.value.trim()!=="")?__fsL107092.__up.gn("gap-lim-"+r+"-round"):null,
   gift:__fsL107092.__up.gn("gap-lim-"+r+"-gift"),ret:__fsL107092.__up.gn("gap-lim-"+r+"-ret")}});save();toast("额度已保存，结账折扣/抹零按此拦截");return {__r:1,v:undefined};}
if(__fsL107092.act==="area-add"){if(!__fsL107092.__up.gv("gap-a-area"))return {__r:1,v:(toast("填区域"))};__fsL107092.g.areaDish[__fsL107092.__up.gv("gap-a-area")]=__fsL107092.__up.gv("gap-a-dishes");save();render();return {__r:1,v:undefined};}
}
function __fsc107153(__fsL107092){
if(__fsL107092.act==="method-add"){if(!__fsL107092.__up.gv("gap-m-name"))return {__r:1,v:(toast("填做法/加料"))};__fsL107092.g.methodSoldout.unshift(__fsL107092.__up.gv("gap-m-name"));save();render();return {__r:1,v:undefined};}
}
function __fsc107154(__fsL107092){
if(__fsL107092.act==="add"){__fsL107092.kk=(__fsL107092.el.getAttribute("data-k"));__fsL107092.rec=({date:__fsL107092.today});
  if(__fsL107092.kk==="deposits")__fsL107092.rec={name:__fsL107092.__up.gv("gap-d-name"),phone:__fsL107092.__up.gv("gap-d-phone"),amt:__fsL107092.__up.gn("gap-d-amt"),date:__fsL107092.__up.gv("gap-d-date")||__fsL107092.today,st:__fsL107092.__up.gv("gap-d-st")};
  else if(__fsL107092.kk==="patrols")__fsL107092.rec={date:__fsL107092.today,store:__fsL107092.__up.gv("gap-p-store"),by:__fsL107092.__up.gv("gap-p-by"),score:__fsL107092.__up.gn("gap-p-score"),note:__fsL107092.__up.gv("gap-p-note")};
  else if(__fsL107092.kk==="cashins")__fsL107092.rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),by:__fsL107092.__up.gv("gap-ci-by"),amt:__fsL107092.__up.gn("gap-ci-amt"),note:__fsL107092.__up.gv("gap-ci-note")};
  else if(__fsL107092.kk==="certs")__fsL107092.rec={name:__fsL107092.__up.gv("gap-ct-name"),type:__fsL107092.__up.gv("gap-ct-type"),exp:__fsL107092.__up.gv("gap-ct-exp")};
  else if(__fsL107092.kk==="qc")__fsL107092.rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),type:__fsL107092.__up.gv("gap-q-type"),item:__fsL107092.__up.gv("gap-q-item"),by:__fsL107092.__up.gv("gap-q-by"),note:__fsL107092.__up.gv("gap-q-note")};
  else if(__fsL107092.kk==="supEval")__fsL107092.rec={date:__fsL107092.today,name:__fsL107092.__up.gv("gap-s-name"),score:__fsL107092.__up.gn("gap-s-score"),note:__fsL107092.__up.gv("gap-s-note")};
  else if(__fsL107092.kk==="exchanges")__fsL107092.rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),old:__fsL107092.__up.gv("gap-e-old"),nw:__fsL107092.__up.gv("gap-e-new"),diff:__fsL107092.__up.gn("gap-e-diff"),note:__fsL107092.__up.gv("gap-e-note")};
  else if(__fsL107092.kk==="piece")__fsL107092.rec={date:__fsL107092.today,name:__fsL107092.__up.gv("gap-pc-name"),qty:__fsL107092.__up.gn("gap-pc-qty"),rate:__fsL107092.__up.gn("gap-pc-rate")};
  else if(__fsL107092.kk==="shareTables")__fsL107092.rec={date:new Date().toLocaleString("zh-CN",{hour12:false}),table:__fsL107092.__up.gv("gap-sh-table"),party:__fsL107092.__up.gv("gap-sh-party"),note:__fsL107092.__up.gv("gap-sh-note")};
  __fsL107092.g[__fsL107092.kk].unshift(__fsL107092.rec);save();render();toast("已登记");return {__r:1,v:undefined};}
}
function __fsd107151(Lup,__this,__args,e){var __fsL107092={__up:Lup,__this:__this,__args:__args};__fsL107092.e=e;var __hs=[__fsc107152,__fsc107153,__fsc107154];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107092);if(__o&&__o.__r)return __o.v}}
function __fsp107150(__fsL107092){return (function (e){return __fsd107151(__fsL107092,this,arguments,e)})}
function __fsc107159(__fsL107092){
if(__fsL107092.k==="exch"&&!(typeof isRetailMode==="function"&&isRetailMode()))return {__r:1,v:undefined};
if(view==="reserve"&&__fsL107092.k==="deposit"&&typeof salesMgrLockedMe==="function"&&salesMgrLockedMe())return {__r:1,v:undefined};
if(view==="reserve"&&__fsL107092.k==="deposit"&&(window._resGroupOpen||"日常预订")!=="客户管理")return {__r:1,v:undefined};
}
function __fsc107160(__fsL107092){
if(view==="stock"&&({qc:"库存管理",sup:"采购管理",reorder:"采购管理"})[__fsL107092.k]
    &&window.stockCatNow&&stockCatNow()!==({qc:"库存管理",sup:"采购管理",reorder:"采购管理"})[__fsL107092.k])return {__r:1,v:undefined};
if(__fsL107092.__up._map[__fsL107092.k]===view&&!document.getElementById("gapPanel-"+__fsL107092.k)){__fsL107092._rep=(__fsL107092.__up.v.querySelector('[id^="repSec-"]'));if(__fsL107092._rep)__fsL107092._rep.insertAdjacentHTML("beforebegin",__fsL107092.__up.__up.gapHtml([__fsL107092.k]));else __fsL107092.__up.v.insertAdjacentHTML("beforeend",__fsL107092.__up.__up.gapHtml([__fsL107092.k]))}
}
function __fsd107158(Lup,__this,__args,k){var __fsL107092={__up:Lup,__this:__this,__args:__args};__fsL107092.k=k;var __hs=[__fsc107159,__fsc107160];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107092);if(__o&&__o.__r)return __o.v}}
function __fsp107157(__fsL107092){return (function (k){return __fsd107158(__fsL107092,this,arguments,k)})}
function __fsc107161(__fsL107092){
void((Object.keys(__fsL107092._map)).forEach(__fsp107157(__fsL107092)));
}
function __fsc107163(__fsL107092){
__fsL107092._map=({cfg:"store",deposit:"reserve",patrol:"group",cashin:"finance",cert:"store",qc:"stock",sup:"stock",exch:"bills",piece:"people",fin:"finance",abc:"",reorder:"stock",wait:"call",limit:"security",area:"store",share:"biz"});
__fsL107092.v=(document.getElementById("view"));
if(__fsL107092.v){var __fso107162=__fsc107161(__fsL107092);if(__fso107162&&(__fso107162.__r||__fso107162.__b||__fso107162.__c))return __fso107162;}
}
function __fsc107165(__fsL107092){
if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){var __fso107164=__fsc107163(__fsL107092);if(__fso107164&&(__fso107164.__r||__fso107164.__b||__fso107164.__c))return __fso107164;}
if(window._gapPlace)_gapPlace()
}
function __fsc107169(__fsL107092){
__fsL107092.__up._gapRender();
try{var __fso107166=__fsc107165(__fsL107092);if(__fso107166&&(__fso107166.__r||__fso107166.__b||__fso107166.__c))return __fso107166;}catch(__fse107167){__fsL107092.e=__fse107167;var __fso107168=undefined(__fsL107092);if(__fso107168&&(__fso107168.__r||__fso107168.__b||__fso107168.__c))return __fso107168;}
}
function __fsd107156(Lup,__this,__args){var __fsL107092={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc107169];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107092);if(__o&&__o.__r)return __o.v}}
function __fsp107155(__fsL107092){return (function (){return __fsd107156(__fsL107092,this,arguments)})}
function __fsc107170(__fsL107092){
__fsL107092.gapTab=("cfg");
void((document).addEventListener(("click"),__fsp107150(__fsL107092),(true)));
__fsL107092._gapRender=(render);
void((render = __fsp107155(__fsL107092)));
}
(function (){var __fsL107092={__this:this,__args:arguments};var __hs=[__fsc107149,__fsc107170];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107092);if(__o&&__o.__r)return __o.v}})();

/* 手册细功能补全+界面优化：银豹/二维火/客如云/奥琦玮/思迅手册对照 */
function __fsc107173(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-m-area","区域(空=全部)")+'<select id="g2-m-per"><option>每桌一份</option><option>每人一份</option></select>'
   +__fsL107171.__up.inp("g2-m-dish","必点菜(多选一用/分隔)")+'<button class="btn pri" data-gap2act="add" data-k="mustOrder">加必点规则</button></div>'
   +__fsL107171.__up.tbl(["区域","方式","必点菜",""],__fsL107171.g.mustOrder.map(function(x,i){return __fsL107171.__up.row([esc(x.area||"全部"),esc(x.per),esc(x.dish),__fsL107171.__up.del("mustOrder",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+__fsL107171.__up.inp("g2-b-price","餐标/人","number")+__fsL107171.__up.inp("g2-b-dishes","排菜方案")
   +'<button class="btn pri" data-gap2act="add" data-k="banquet">加餐标方案</button></div>'
   +__fsL107171.__up.tbl(["餐标","排菜方案",""],__fsL107171.g.banquet.map(function(x,i){return __fsL107171.__up.row([""+x.price+"/人",esc(x.dishes),__fsL107171.__up.del("banquet",i)])}).join(""));
}
function __fsc107175(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">'
   +'<label>人均消费提醒阈值<input id="g2-w-cap" type="number" value="'+__fsL107171.c.perCapitaWarn+'"></label>'
   +'<label>餐位费名称<input id="g2-w-seat" value="'+esc(__fsL107171.c.seatFeeName)+'"></label>'
   +'<label>预约提醒提前(小时)<input id="g2-w-rh" type="number" value="'+__fsL107171.c.reserveRemindH+'"></label>'
   +'<label>逾期保留(分钟)<input id="g2-w-keep" type="number" value="'+__fsL107171.c.reserveKeepMin+'"></label>'
   +'<label>逾期冲突提醒(分钟)<input id="g2-w-conf" type="number" value="'+__fsL107171.c.reserveConflictMin+'"></label>'
   +'<button class="btn pri big" data-gap2act="warn-save">保存</button></div>';
}
function __fsc107177(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-l-table","桌号")+__fsL107171.__up.inp("g2-l-by","锁台员工")
   +'<button class="btn pri" data-gap2act="add" data-k="locks">锁台</button>'
   +'</div>'
   +__fsL107171.__up.tbl(["桌号","锁台员工","时间",""],__fsL107171.g.locks.map(function(x,i){return __fsL107171.__up.row([esc(x.table),esc(x.by),esc(x.date),__fsL107171.__up.del("locks",i)])}).join(""))
}
function __fsc107179(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-c-code","暗号(2-8字)")+__fsL107171.__up.inp("g2-c-dish","解锁菜品")+__fsL107171.__up.inp("g2-c-price","暗号价","number")
   +'<button class="btn pri" data-gap2act="add" data-k="codes">加暗号</button></div>'
   +__fsL107171.__up.tbl(["暗号","菜品","暗号价",""],__fsL107171.g.codes.map(function(x,i){return __fsL107171.__up.row([esc(x.code),esc(x.dish),""+x.price,__fsL107171.__up.del("codes",i)])}).join(""));
}
function __fsc107181(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-s-name","购物卡名")+__fsL107171.__up.inp("g2-s-amt","售卡金额","number")+__fsL107171.__up.inp("g2-s-cat","限定分类")+__fsL107171.__up.inp("g2-s-disc","分类折扣(8=8折)","number")
   +'<button class="btn pri" data-gap2act="add" data-k="shopCards">加购物卡</button></div>'
   +__fsL107171.__up.tbl(["购物卡","金额","限定分类","折扣",""],__fsL107171.g.shopCards.map(function(x,i){return __fsL107171.__up.row([esc(x.name),""+x.amt,esc(x.cat),x.disc+"折",__fsL107171.__up.del("shopCards",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+__fsL107171.__up.inp("g2-g-name","礼品包名")+__fsL107171.__up.inp("g2-g-items","内容(积分/余额/券/次卡)")
   +'<button class="btn pri" data-gap2act="add" data-k="giftPacks">加礼品包</button></div>'
   +__fsL107171.__up.tbl(["礼品包","内容",""],__fsL107171.g.giftPacks.map(function(x,i){return __fsL107171.__up.row([esc(x.name),esc(x.items),__fsL107171.__up.del("giftPacks",i)])}).join(""));
}
function __fsc107183(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap"><select id="g2-r-type"><option>退菜原因</option><option>赠菜原因</option><option>反结账原因</option><option>打折原因</option><option>报损原因</option></select>'
   +__fsL107171.__up.inp("g2-r-text","原因短语")+'<button class="btn pri" data-gap2act="add" data-k="reasons">加原因</button></div>'
   +__fsL107171.__up.tbl(["类型","原因",""],__fsL107171.g.reasons.map(function(x,i){return __fsL107171.__up.row([esc(x.type),esc(x.text),__fsL107171.__up.del("reasons",i)])}).join(""));
}
function __fsc107185(__fsL107171){
__fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+["正餐","快餐","酒吧","茶饮","火锅","烧烤","烘焙","零售"].map(function(m){
   return '<button class="btn big'+(__fsL107171.c.mode===m?" pri":"")+'" data-gap2act="mode" data-v="'+m+'">'+m+'模式</button>'}).join("")+'</div>'
   +'<p>当前业态：<b>'+esc(__fsL107171.c.mode)+'</b>（切换自动配开关：快餐开快速结账，酒吧开存酒计时，正餐开桌台预结）</p>';
}
function __fsc107187(__fsL107171){
if(__fsL107171.__up.tab2==="round"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+[["none","不处理"],["down1","抹零到元"],["down01","抹零到角"],["round1","四舍五入到元"],["round01","四舍五入到角"]].map(function(m){
   return '<button class="btn big'+(__fsL107171.c.rounding===m[0]?" pri":"")+'" data-gap2act="round" data-v="'+m[0]+'">'+m[1]+'</button>'}).join("")+'</div>';
 }else if(__fsL107171.__up.tab2==="credit"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-cr-phone","手机号")
   +'<button class="btn pri" data-gap2act="credit" data-v="2">就餐+2</button><button class="btn" data-gap2act="credit" data-v="-2">过号-2</button></div>'
   +__fsL107171.__up.tbl(["手机号","信用值","取号限制"],Object.keys(__fsL107171.g.credit).map(function(p){
    return __fsL107171.__up.row([esc(p),__fsL107171.g.credit[p],__fsL107171.g.credit[p]<=0?"只能现场取号":"可远程取号"])}).join(""));
 }else if(__fsL107171.__up.tab2==="split"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+__fsL107171.__up.inp("g2-td-dish","菜品")+__fsL107171.__up.inp("g2-td-from","原桌")+__fsL107171.__up.inp("g2-td-to","转到桌")
   +'<button class="btn pri" data-gap2act="add" data-k="transferDish">登记转菜</button></div>'
   +__fsL107171.__up.tbl(["菜品","原桌","转到","时间",""],__fsL107171.g.transferDish.map(function(x,i){return __fsL107171.__up.row([esc(x.dish),esc(x.from),esc(x.to),esc(x.date),__fsL107171.__up.del("transferDish",i)])}).join(""));
 }else if(__fsL107171.__up.tab2==="cold"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-co-name","冷柜")+__fsL107171.__up.inp("g2-co-temp","温度℃","number")+__fsL107171.__up.inp("g2-co-by","记录人")
   +'<button class="btn pri" data-gap2act="add" data-k="cold">记温度</button></div>'
   +__fsL107171.__up.tbl(["时间","冷柜","温度","记录人",""],__fsL107171.g.cold.map(function(x,i){
    return __fsL107171.__up.row([esc(x.date),esc(x.name),'<b style="color:'+(x.temp>8?"red":"inherit")+'">'+x.temp+'℃</b>',esc(x.by),__fsL107171.__up.del("cold",i)])}).join(""))
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+__fsL107171.__up.inp("g2-ma-item","腌制原料")+__fsL107171.__up.inp("g2-ma-hours","保质小时","number")
   +'<button class="btn pri" data-gap2act="add" data-k="marinate">记腌制</button></div>'
   +__fsL107171.__up.tbl(["腌制时间","原料","到期",""],__fsL107171.g.marinate.map(function(x,i){return __fsL107171.__up.row([esc(x.date),esc(x.item),esc(x.exp),__fsL107171.__up.del("marinate",i)])}).join(""));
 }else if(__fsL107171.__up.tab2==="fixed"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+__fsL107171.__up.inp("g2-fx-dish","固价菜(不可改价可赠送)")
   +'<button class="btn pri" data-gap2act="add" data-k="fixedPrice">加固价菜</button></div>'
   +__fsL107171.__up.tbl(["固价菜",""],__fsL107171.g.fixedPrice.map(function(x,i){return __fsL107171.__up.row([esc(x),__fsL107171.__up.del("fixedPrice",i)])}).join(""));
 }else if(__fsL107171.__up.tab2==="hot"){
  __fsL107171.sales=({});
  (S.bills||[]).forEach(function(b){(b.items||[]).forEach(function(it){__fsL107171.sales[it.name]=(__fsL107171.sales[it.name]||0)+(+it.qty||1)})});
  __fsL107171.arr=(Object.keys(__fsL107171.sales).sort(function(a,b){return __fsL107171.sales[b]-__fsL107171.sales[a]}).slice(0,20));
  __fsL107171.h+=__fsL107171.__up.tbl(["常点菜","销量"],__fsL107171.arr.map(function(n){return __fsL107171.__up.row([esc(n),__fsL107171.sales[n]])}).join(""));
 }else if(__fsL107171.__up.tab2==="mine"){
  __fsL107171.h+='<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">'
   +pickChecks("g2-my","我负责的桌号",(S.tables||[]).map(function(t){return t.name}),__fsL107171.c.myTables,true)
   +'<button class="btn pri big" data-gap2act="mine-save">保存</button></div>';
 }
}
function __fsc107189(__fsL107171){
if(__fsL107171.__up.tab2==="mode"){var __fso107186=__fsc107185(__fsL107171);if(__fso107186&&(__fso107186.__r||__fso107186.__b||__fso107186.__c))return __fso107186;}else{var __fso107188=__fsc107187(__fsL107171);if(__fso107188&&(__fso107188.__r||__fso107188.__b||__fso107188.__c))return __fso107188;}
}
function __fsc107191(__fsL107171){
if(__fsL107171.__up.tab2==="reason"){var __fso107184=__fsc107183(__fsL107171);if(__fso107184&&(__fso107184.__r||__fso107184.__b||__fso107184.__c))return __fso107184;}else{var __fso107190=__fsc107189(__fsL107171);if(__fso107190&&(__fso107190.__r||__fso107190.__b||__fso107190.__c))return __fso107190;}
}
function __fsc107193(__fsL107171){
if(__fsL107171.__up.tab2==="card"){var __fso107182=__fsc107181(__fsL107171);if(__fso107182&&(__fso107182.__r||__fso107182.__b||__fso107182.__c))return __fso107182;}else{var __fso107192=__fsc107191(__fsL107171);if(__fso107192&&(__fso107192.__r||__fso107192.__b||__fso107192.__c))return __fso107192;}
}
function __fsc107195(__fsL107171){
if(__fsL107171.__up.tab2==="code"){var __fso107180=__fsc107179(__fsL107171);if(__fso107180&&(__fso107180.__r||__fso107180.__b||__fso107180.__c))return __fso107180;}else{var __fso107194=__fsc107193(__fsL107171);if(__fso107194&&(__fso107194.__r||__fso107194.__b||__fso107194.__c))return __fso107194;}
}
function __fsc107197(__fsL107171){
if(__fsL107171.__up.tab2==="lock"){var __fso107178=__fsc107177(__fsL107171);if(__fso107178&&(__fso107178.__r||__fso107178.__b||__fso107178.__c))return __fso107178;}else{var __fso107196=__fsc107195(__fsL107171);if(__fso107196&&(__fso107196.__r||__fso107196.__b||__fso107196.__c))return __fso107196;}
}
function __fsc107199(__fsL107171){
if(__fsL107171.__up.tab2==="warn"){var __fso107176=__fsc107175(__fsL107171);if(__fso107176&&(__fso107176.__r||__fso107176.__b||__fso107176.__c))return __fso107176;}else{var __fso107198=__fsc107197(__fsL107171);if(__fso107198&&(__fso107198.__r||__fso107198.__b||__fso107198.__c))return __fso107198;}
}
function __fsc107201(__fsL107171){
__fsL107171.g=(__fsL107171.__up.G2());__fsL107171.c=(__fsL107171.g.cfg);
__fsL107171.tabs=([["must","开台必点·餐标"],["warn","人均提醒·预约参数"],["lock","锁台"],["code","暗号口令"],["card","购物卡·礼品包"],["reason","原因字典"],["mode","业态一键模式"],["round","零头处理"],["credit","排队信用值"],["split","转菜"],["cold","冷柜·腌制台账"],["fixed","固价菜"],["hot","常点菜"]]);
__fsL107171._only=(__fsL107171.only&&__fsL107171.only.length?__fsL107171.only:null);__fsL107171._savedTab=(__fsL107171.__up.tab2);
if(__fsL107171._only){__fsL107171.tabs=__fsL107171.tabs.filter(function(t){return __fsL107171._only.indexOf(t[0])>=0});if(__fsL107171._only.indexOf(__fsL107171.__up.tab2)<0)__fsL107171.__up.tab2=__fsL107171._only[0]}
__fsL107171.h=('<div class="card" id="gap2Panel'+(__fsL107171._only?"-"+__fsL107171.__up.tab2:"")+'" style="margin-bottom:16px"><div class="sec-title"><b>'+(__fsL107171._only?__fsL107171.tabs.map(function(t){return t[1]}).join(" · "):"手册细功能")+'</b></div>'
  +(__fsL107171._only&&__fsL107171.tabs.length<2?"":'<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">'+__fsL107171.tabs.map(function(t){
   return '<button class="btn'+(__fsL107171.__up.tab2===t[0]?" pri":"")+'" data-gap2act="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div>'));
}
function __fsc107202(__fsL107171){
if(__fsL107171.__up.tab2==="must"){var __fso107174=__fsc107173(__fsL107171);if(__fso107174&&(__fso107174.__r||__fso107174.__b||__fso107174.__c))return __fso107174;}else{var __fso107200=__fsc107199(__fsL107171);if(__fso107200&&(__fso107200.__r||__fso107200.__b||__fso107200.__c))return __fso107200;}
__fsL107171._out=(__fsL107171.h+"</div>");
__fsL107171.__up.tab2=__fsL107171._savedTab;
return {__r:1,v:(__fsL107171._out)};
}
function __fsd107172(Lup,__this,__args,only){var __fsL107171={__up:Lup,__this:__this,__args:__args};__fsL107171.only=only;var __hs=[__fsc107201,__fsc107202];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107171);if(__o&&__o.__r)return __o.v}}
function __fsc107203(__fsL107171){
__fsL107171.G2=function G2(){if(!S.gap2)S.gap2={};var g=S.gap2;
 g.cfg=g.cfg||{perCapitaWarn:150,blindShift:false,rounding:"none",seatFeeName:"餐位费",reserveRemindH:2,reserveKeepMin:30,reserveConflictMin:30,mode:"正餐",myTables:""};
 ["mustOrder","banquet","locks","codes","shopCards","giftPacks","reasons","splitTables","transferDish","cold","marinate","fixedPrice","blindRecords","freezeRecords"].forEach(function(k){if(!Array.isArray(g[k]))g[k]=[]});
 g.credit=g.credit||{};return g};
__fsL107171.gv=function gv(id){var e=document.getElementById(id);return e?e.value.trim():""};
__fsL107171.gn=function gn(id){return parseFloat(__fsL107171.gv(id))||0};
__fsL107171.row=function row(c){return "<tr>"+c.map(function(x){return "<td>"+x+"</td>"}).join("")+"</tr>"};
__fsL107171.tbl=function tbl(h,r){return '<div style="overflow-x:auto;overflow-y:hidden"><table class="rep-table" style="width:100%"><thead><tr>'+h.map(function(x){return "<th>"+x+"</th>"}).join("")+"</tr></thead><tbody>"+(r||__fsL107171.row(['<span class="muted">暂无</span>']))+"</tbody></table></div>"};
__fsL107171.del=function del(k,i){return '<button class="btn mini danger" data-gap2act="del" data-k="'+k+'" data-i="'+i+'">删</button>'};
__fsL107171.inp=function inp(id,ph,type){return '<input id="'+id+'" type="'+(type||"text")+'" placeholder="'+ph+'" style="min-height:44px">'};
__fsL107171.html2=function html2(only){return __fsd107172(__fsL107171,this,arguments,only)};
}
function __fsc107206(__fsL107171){
__fsL107171.rec={area:__fsL107171.__up.gv("g2-m-area"),per:__fsL107171.__up.gv("g2-m-per"),dish:__fsL107171.__up.gv("g2-m-dish")};
}
function __fsc107208(__fsL107171){
__fsL107171.rec={price:__fsL107171.__up.gn("g2-b-price"),dishes:__fsL107171.__up.gv("g2-b-dishes")};
}
function __fsc107210(__fsL107171){
__fsL107171.rec={table:__fsL107171.__up.gv("g2-l-table"),by:__fsL107171.__up.gv("g2-l-by"),date:__fsL107171.now};
}
function __fsc107212(__fsL107171){
if(__fsL107171.k==="codes")__fsL107171.rec={code:__fsL107171.__up.gv("g2-c-code"),dish:__fsL107171.__up.gv("g2-c-dish"),price:__fsL107171.__up.gn("g2-c-price")};
  else if(__fsL107171.k==="shopCards")__fsL107171.rec={name:__fsL107171.__up.gv("g2-s-name"),amt:__fsL107171.__up.gn("g2-s-amt"),cat:__fsL107171.__up.gv("g2-s-cat"),disc:__fsL107171.__up.gn("g2-s-disc")};
  else if(__fsL107171.k==="giftPacks")__fsL107171.rec={name:__fsL107171.__up.gv("g2-g-name"),items:__fsL107171.__up.gv("g2-g-items")};
  else if(__fsL107171.k==="reasons")__fsL107171.rec={type:__fsL107171.__up.gv("g2-r-type"),text:__fsL107171.__up.gv("g2-r-text")};
  else if(__fsL107171.k==="splitTables")__fsL107171.rec={table:__fsL107171.__up.gv("g2-sp-table"),to:__fsL107171.__up.gv("g2-sp-to"),date:__fsL107171.now};
  else if(__fsL107171.k==="transferDish")__fsL107171.rec={dish:__fsL107171.__up.gv("g2-td-dish"),from:__fsL107171.__up.gv("g2-td-from"),to:__fsL107171.__up.gv("g2-td-to"),date:__fsL107171.now};
  else if(__fsL107171.k==="cold")__fsL107171.rec={name:__fsL107171.__up.gv("g2-co-name"),temp:__fsL107171.__up.gn("g2-co-temp"),by:__fsL107171.__up.gv("g2-co-by"),date:__fsL107171.now};
  else if(__fsL107171.k==="marinate"){__fsL107171.exp=(new Date(Date.now()+__fsL107171.__up.gn("g2-ma-hours")*36e5));
   __fsL107171.rec={item:__fsL107171.__up.gv("g2-ma-item"),date:__fsL107171.now,exp:__fsL107171.exp.toLocaleString("zh-CN",{hour12:false})}}
  else if(__fsL107171.k==="fixedPrice"){__fsL107171.g.fixedPrice.unshift(__fsL107171.__up.gv("g2-fx-dish"));save();render();return {__r:1,v:undefined};}
  else if(__fsL107171.k==="freezeRecords"){if(!__fsL107171.__up.gv("g2-f-by"))return {__r:1,v:(toast("填交班人"))};
   __fsL107171.rec={date:__fsL107171.today,by:__fsL107171.__up.gv("g2-f-by"),cash:__fsL107171.__up.gn("g2-f-cash"),scope:__fsL107171.__up.gv("g2-f-scope")||"仅当前收银员"}}
}
function __fsc107214(__fsL107171){
if(__fsL107171.k==="locks"){var __fso107211=__fsc107210(__fsL107171);if(__fso107211&&(__fso107211.__r||__fso107211.__b||__fso107211.__c))return __fso107211;}else{var __fso107213=__fsc107212(__fsL107171);if(__fso107213&&(__fso107213.__r||__fso107213.__b||__fso107213.__c))return __fso107213;}
}
function __fsc107216(__fsL107171){
if(__fsL107171.k==="banquet"){var __fso107209=__fsc107208(__fsL107171);if(__fso107209&&(__fso107209.__r||__fso107209.__b||__fso107209.__c))return __fso107209;}else{var __fso107215=__fsc107214(__fsL107171);if(__fso107215&&(__fso107215.__r||__fso107215.__b||__fso107215.__c))return __fso107215;}
}
function __fsc107218(__fsL107171){
__fsL107171.k=(__fsL107171.el.getAttribute("data-k"));__fsL107171.rec=({date:__fsL107171.now});
if(__fsL107171.k==="mustOrder"){var __fso107207=__fsc107206(__fsL107171);if(__fso107207&&(__fso107207.__r||__fso107207.__b||__fso107207.__c))return __fso107207;}else{var __fso107217=__fsc107216(__fsL107171);if(__fso107217&&(__fso107217.__r||__fso107217.__b||__fso107217.__c))return __fso107217;}
__fsL107171.g[__fsL107171.k].unshift(__fsL107171.rec);
save();
if(__fsL107171.k==="freezeRecords"){__fsL107171._fm=(document.querySelector('[data-gap2act="add"][data-k="freezeRecords"]'));
   if(__fsL107171._fm&&__fsL107171._fm.closest("#mask")){handoverModal();
    toast("冻结账目交班已保存："+__fsL107171.rec.by+" · "+__fsL107171.rec.cash);return {__r:1,v:undefined};}}
render();
toast("已登记");
return {__r:1,v:undefined};
}
function __fsc107220(__fsL107171){
__fsL107171.el=(__fsL107171.e.target.closest("[data-gap2act]"));
if(!__fsL107171.el)return {__r:1,v:undefined};
__fsL107171.e.stopPropagation();
__fsL107171.act=(__fsL107171.el.getAttribute("data-gap2act"));__fsL107171.g=(__fsL107171.__up.G2());__fsL107171.today=(new Date().toISOString().slice(0,10));__fsL107171.now=(new Date().toLocaleString("zh-CN",{hour12:false}));
if(__fsL107171.act==="tab"){__fsL107171.__up.tab2=__fsL107171.el.getAttribute("data-v");render();return {__r:1,v:undefined};}
if(__fsL107171.act==="del"){__fsL107171.g[__fsL107171.el.getAttribute("data-k")].splice(+__fsL107171.el.getAttribute("data-i"),1);save();render();return {__r:1,v:undefined};}
if(__fsL107171.act==="warn-save"){__fsL107171.g.cfg.perCapitaWarn=__fsL107171.__up.gn("g2-w-cap");__fsL107171.g.cfg.seatFeeName=__fsL107171.__up.gv("g2-w-seat");
  __fsL107171.g.cfg.reserveRemindH=Math.min(12,__fsL107171.__up.gn("g2-w-rh"));__fsL107171.g.cfg.reserveKeepMin=Math.min(240,__fsL107171.__up.gn("g2-w-keep"));
  __fsL107171.g.cfg.reserveConflictMin=Math.min(240,__fsL107171.__up.gn("g2-w-conf"));save();toast("已保存");return {__r:1,v:undefined};}
+'</div>'
if(__fsL107171.act==="mode"){__fsL107171.g.cfg.mode=__fsL107171.el.getAttribute("data-v");
  S.settings=S.settings||{};
  if(__fsL107171.g.cfg.mode==="快餐"){S.settings.quickPay=true}
  if(__fsL107171.g.cfg.mode==="酒吧"){S.settings.wineStore=true;S.settings.timed=true}
  if(__fsL107171.g.cfg.mode==="正餐"){S.settings.quickPay=false}
  save();render();toast(__fsL107171.g.cfg.mode+"模式已切换");return {__r:1,v:undefined};}
if(__fsL107171.act==="round"){__fsL107171.g.cfg.rounding=__fsL107171.el.getAttribute("data-v");save();render();toast("零头处理已保存");return {__r:1,v:undefined};}
if(__fsL107171.act==="credit"){__fsL107171.p=(__fsL107171.__up.gv("g2-cr-phone"));if(!__fsL107171.p)return {__r:1,v:(toast("填手机号"))};
  __fsL107171.g.credit[__fsL107171.p]=Math.max(0,(__fsL107171.g.credit[__fsL107171.p]==null?10:__fsL107171.g.credit[__fsL107171.p])+(+__fsL107171.el.getAttribute("data-v")));save();render();return {__r:1,v:undefined};}
}
function __fsc107221(__fsL107171){
if(__fsL107171.act==="mine-save"){__fsL107171.g.cfg.myTables=__fsL107171.__up.gv("g2-my");save();toast("已保存");return {__r:1,v:undefined};}
if(__fsL107171.act==="blind-save"){__fsL107171._bl=(document.getElementById("g2-blind"));
  __fsL107171.g.cfg.blindShift=__fsL107171._bl?__fsL107171._bl.checked:!__fsL107171.g.cfg.blindShift;save();
  toast(__fsL107171.g.cfg.blindShift?"盲交已保存：交班只输现金不显明细":"盲交已保存：已关闭盲交");return {__r:1,v:undefined};}
if(__fsL107171.act==="add"){var __fso107219=__fsc107218(__fsL107171);if(__fso107219&&(__fso107219.__r||__fso107219.__b||__fso107219.__c))return __fso107219;}
}
function __fsd107205(Lup,__this,__args,e){var __fsL107171={__up:Lup,__this:__this,__args:__args};__fsL107171.e=e;var __hs=[__fsc107220,__fsc107221];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107171);if(__o&&__o.__r)return __o.v}}
function __fsp107204(__fsL107171){return (function (e){return __fsd107205(__fsL107171,this,arguments,e)})}
function __fsc107224(__fsL107171){
__fsL107171._map=({must:"store",warn:"reserve",lock:"",code:"marketing",card:"members",reason:"system",mode:"store",round:"system",credit:"call",split:"",cold:"stock",fixed:"store",hot:"",mine:""});
__fsL107171.v=(document.getElementById("view"));
if(__fsL107171.v)Object.keys(__fsL107171._map).forEach(function(k){if(view==="reserve"&&k==="warn"&&(window._resGroupOpen||"日常预订")!=="预订设置")return;
   if(view==="stock"&&k==="cold"&&window.stockCatNow&&stockCatNow()!=="库存管理")return;if(__fsL107171._map[k]===view&&!document.getElementById("gap2Panel-"+k)){var _rep=__fsL107171.v.querySelector('[id^="repSec-"]');if(_rep)_rep.insertAdjacentHTML("beforebegin",__fsL107171.__up.html2([k]));else __fsL107171.v.insertAdjacentHTML("beforeend",__fsL107171.__up.html2([k]))}});
}
function __fsc107226(__fsL107171){
if(merchantLoggedStore()&&!(view==="biz"&&curTable)
  &&(typeof secCan!=="function"||secCan(view))){var __fso107225=__fsc107224(__fsL107171);if(__fso107225&&(__fso107225.__r||__fso107225.__b||__fso107225.__c))return __fso107225;}
if(window._gapPlace)_gapPlace()
}
function __fsc107230(__fsL107171){
__fsL107171.__up._g2Render();
try{var __fso107227=__fsc107226(__fsL107171);if(__fso107227&&(__fso107227.__r||__fso107227.__b||__fso107227.__c))return __fso107227;}catch(__fse107228){__fsL107171.e=__fse107228;var __fso107229=undefined(__fsL107171);if(__fso107229&&(__fso107229.__r||__fso107229.__b||__fso107229.__c))return __fso107229;}
}
function __fsd107223(Lup,__this,__args){var __fsL107171={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc107230];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107171);if(__o&&__o.__r)return __o.v}}
function __fsp107222(__fsL107171){return (function (){return __fsd107223(__fsL107171,this,arguments)})}
function __fsc107231(__fsL107171){
__fsL107171.css=(document.createElement("style"));
__fsL107171.css.textContent=
".orderwrap{grid-template-columns:1fr 420px!important;gap:16px}"
+".order-side,.card.cart{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto}"
+".cats{position:sticky;top:0;z-index:5;background:var(--bg,#fff);padding:10px 0}"
+".cats button{min-height:48px;padding:10px 20px;font-size:16px}"
+".dishes{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important;gap:12px}"
+".dish{min-height:104px;padding:var(--dish-pad,16px)!important}.dish b{font-size:var(--dish-font,17px)!important}"
+".dish .money,.table-card .money{font-variant-numeric:tabular-nums;font-weight:800}"
+".table-card{padding:16px!important}.table-card .shape{width:48px!important;height:48px!important}"
+"body.bizmode .btn{min-height:50px;font-size:16px}body.bizmode .btn.big{min-height:58px;font-size:18px}"
+".cart-item .mini,.qty button{min-width:44px;min-height:44px}"
+".neon-legend{display:none!important}"
+"#mask .foot{position:sticky;bottom:0;background:inherit;padding:12px 0;z-index:3}"
+"@media(max-width:1100px){.orderwrap{grid-template-columns:1fr!important}.order-side,.card.cart{position:static;max-height:none}}";
document.head.appendChild(__fsL107171.css);
__fsL107171.tab2=("must");
void((document).addEventListener(("click"),__fsp107204(__fsL107171),(true)));
__fsL107171._g2Render=(render);
void((render = __fsp107222(__fsL107171)));
}
(function (){var __fsL107171={__this:this,__args:arguments};var __hs=[__fsc107203,__fsc107231];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107171);if(__o&&__o.__r)return __o.v}})();
