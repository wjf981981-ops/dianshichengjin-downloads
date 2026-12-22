function __fsc101972(__fsL101969){
if(__fsL101969._tip)__fsL101969._tip.classList.remove("show");
__fsL101969.w=(__fsL101969.kb.offsetWidth||Math.min(640,window.innerWidth*.96));
__fsL101969.left=(Math.min(Math.max(8,__fsL101969.r.left),Math.max(8,window.innerWidth-__fsL101969.w-8)));
__fsL101969.top=(__fsL101969.r.bottom+6);
__fsL101969.kb.style.left=__fsL101969.left+"px";
__fsL101969.kb.style.top=__fsL101969.top+"px";
__fsL101969.kb.style.bottom="auto";
__fsL101969.kb.style.transform="none";
__fsL101969.kb.style.maxHeight=Math.max(180,window.innerHeight-__fsL101969.top-8)+"px";
__fsL101969.kb.style.overflowY="auto";
document.body.style.paddingBottom=""
}
function kbPlace(){var __fsL101969={__this:this,__args:arguments};var __hs=[__fsc101970,__fsc101971,__fsc101972];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101969);if(__o&&__o.__r)return __o.v}}
window.addEventListener("resize",function(){if(kbTarget)kbPlace()});
document.addEventListener("scroll",function(){if(kbTarget&&!kbDragging)kbPlace()},true);
/* 按住键盘顶部拖动手柄挪到屏幕任意位置，位置记住（双击手柄恢复默认位置） */
(function(){var kb=document.getElementById("kb");if(!kb)return;
 kb.addEventListener("pointerdown",function(e){
  var head=e.target.closest&&e.target.closest(".kb-head");if(!head)return;
  if(e.target.closest("select,button"))return;
  e.preventDefault();kbDragging=true;
  var r=kb.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
  kb.classList.add("follow");kb.classList.remove("bottom");
  kb.style.bottom="auto";kb.style.transform="none";document.body.style.paddingBottom="";
  try{head.setPointerCapture(e.pointerId)}catch(err){}
  function mv(ev){var w=kb.offsetWidth,h=kb.offsetHeight;
   var left=Math.min(Math.max(0,ev.clientX-dx),Math.max(0,window.innerWidth-w));
   var top=Math.min(Math.max(0,ev.clientY-dy),Math.max(0,window.innerHeight-h));
   kb.style.left=left+"px";kb.style.top=top+"px";
   kb.style.maxHeight=Math.max(180,window.innerHeight-top-8)+"px";kb.style.overflowY="auto";
   kbDragPos={x:left,y:top}}
  function up(){kbDragging=false;
   head.removeEventListener("pointermove",mv);head.removeEventListener("pointerup",up);
   head.removeEventListener("pointercancel",up);
   if(kbDragPos)try{localStorage.setItem("dscj-kb-pos",JSON.stringify(kbDragPos))}catch(err){}
   if(kbTarget)kbTarget.focus()}
  head.addEventListener("pointermove",mv);head.addEventListener("pointerup",up);
  head.addEventListener("pointercancel",up)});
 kb.addEventListener("dblclick",function(e){
  if(!(e.target.closest&&e.target.closest(".kb-grip")))return;
  kbDragPos=null;try{localStorage.removeItem("dscj-kb-pos")}catch(err){}
  kbPlace()});
})();
function __fsc101974(__fsL101973){
__fsL101973.kb=($("#kb"));
if(!kbTarget){__fsL101973.kb.classList.remove("show");return {__r:1,v:undefined};}
__fsL101973.label=((kbTarget.placeholder||kbTarget.id||"输入")+"");
__fsL101973.h=('<div class="kb-head"><span class="kb-grip" title="按住拖动键盘">⠿</span><b>'+esc(__fsL101973.label)+'</b>'
  +'<select id="kbLang" aria-label="输入法语言">'
  +KB_LANGS.map(function(l){return '<option value="'+l[0]+'" '+(kbMode===l[0]?"selected":"")+">"+l[1]+"</option>"}).join("")
  +"</select>"
  +'<button data-kb="close" style="padding:5px 13px;min-height:34px">收起 ✕</button></div>');
if(kbMode==="pinyin"||kbMode==="shuangpin"||kbMode==="wubi"){
  __fsL101973.cands=(kbCandidates());
  if(kbComp)__fsL101973.h+='<div class="kb-cands"><span class="comp">'+esc(kbComp)+"</span>"
     +__fsL101973.cands.map(function(c){return '<button data-kb="cand" data-v="'+esc(c.t)+'"'
       +(c.dish?' class="dish-cand"':"")+">"+esc(c.t)
       +(c.dish&&c.price!=null?' '+c.price:"")+"</button>"}).join("")
     +(__fsL101973.cands.length?"":'<span class="muted">无候选</span>')
   +"</div>";
 }
}
function __fsc101975(__fsL101973){
if(kbMode==="num"){
  __fsL101973.decOk=(kbAllowDecimal(kbTarget));
  __fsL101973.h+='<div class="kb-value" id="kbValue">'+esc(kbTarget.value||"0")+'</div>';
  if(kbIsAmount(kbTarget)){
   __fsL101973.h+='<div class="kb-row" style="grid-template-columns:repeat(4,1fr)">'
    +[100,50,20,10].map(function(a){
      return '<button class="kb-quick" data-kb="quick" data-v="'+a+'">+'+a+'</button>'}).join("")
    +'</div>'}
  [["1","2","3","⌫"],["4","5","6","clear"],["7","8","9","."],
   ["00","0","done"]].forEach(function(r){
   __fsL101973.h+='<div class="kb-row" style="grid-template-columns:repeat(4,1fr)">'
    +r.map(function(k){
      if(k==="⌫")return '<button class="kb-del" data-kb="key" data-v="⌫" aria-label="退格">⌫</button>';
      if(k==="clear")return '<button data-kb="clear">清空</button>';
      if(k==="done")return '<button class="fn" data-kb="done" style="grid-column:span 2">确认 ✓</button>';
      if(k==="."&&!__fsL101973.decOk)return '<button disabled aria-label="小数点">.</button>';
      return '<button data-kb="key" data-v="'+k+'">'+k+'</button>'}).join("")
    +'</div>'});
 }else if(kbMode==="hand"){
  __fsL101973.h+='<canvas id="kbCanvas" width="900" height="260"></canvas>'
   +'<div class="kb-cands" id="handCands"><span class="muted">手写</span></div>'
   +'<div class="kb-row" style="grid-template-columns:1fr 1fr 1fr">'
   +'<button data-kb="hand-clear">清除重写</button>'
   +'<button class="fn" data-kb="hand-recog">识别</button>'
   +'<button data-kb="key" data-v="⌫">⌫ 删除</button></div>';
 }else{
  __fsL101973.rows=__fsL101973.rows;
  if(kbMode==="num")__fsL101973.rows=[["1","2","3"],["4","5","6"],["7","8","9"],[".","0","⌫"]];
  else if(kbMode==="ja")__fsL101973.rows=[
   ["あ","い","う","え","お","か","き","く","け","こ"],
   ["さ","し","す","せ","そ","た","ち","つ","て","と"],
   ["な","に","ぬ","ね","の","は","ひ","ふ","へ","ほ","⌫"],
   ["ま","み","む","め","も","や","ゆ","よ","ら","り","る"]];
  else if(kbMode==="ko")__fsL101973.rows=[
   ["ㄱ","ㄴ","ㄷ","ㄹ","ㅁ","ㅂ","ㅅ","ㅇ","ㅈ","ㅊ"],
   ["ㅋ","ㅌ","ㅍ","ㅎ","ㅏ","ㅑ","ㅓ","ㅕ","ㅗ","ㅛ"],
   ["ㅜ","ㅠ","ㅡ","ㅣ","ㅐ","ㅔ","⌫"]];
  else __fsL101973.rows=[["q","w","e","r","t","y","u","i","o","p"],
   ["a","s","d","f","g","h","j","k","l"],
   ["z","x","c","v","b","n","m","⌫"]];
  __fsL101973.rows.forEach(function(r){
   __fsL101973.h+='<div class="kb-row" style="grid-template-columns:repeat('+r.length+',1fr)">'
    +r.map(function(k){return '<button data-kb="key" data-v="'+k+'">'+k+"</button>"}).join("")+"</div>"});
 }
}
function __fsc101976(__fsL101973){
if(kbMode!=="num"){
  __fsL101973.h+='<div class="kb-row" style="grid-template-columns:1fr 2fr 1fr">'
   +'<button data-kb="clear">清空</button><button data-kb="space">空格 / 选首选</button>'
   +'<button class="fn" data-kb="done">完成 ✓</button></div>'}
__fsL101973.kb.innerHTML=__fsL101973.h;
__fsL101973.kb.className="show bottom"+(kbMode==="num"?" kb-num-mode":"");
kbPlace();
if(!__fsL101973.kb.classList.contains("follow"))document.body.style.paddingBottom=(__fsL101973.kb.offsetHeight+10)+"px";
__fsL101973.sel=($("#kbLang"));
if(__fsL101973.sel)__fsL101973.sel.addEventListener("change",function(){
  kbMode=__fsL101973.sel.value;kbComp="";kbStrokes=0;
  if(kbMode!=="num"){S.settings.ime=kbMode;save()}
  kbRender();if(kbTarget)kbTarget.focus()});
if(kbMode==="hand")kbHandInit();
}
function kbRender(){var __fsL101973={__this:this,__args:arguments};var __hs=[__fsc101974,__fsc101975,__fsc101976];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101973);if(__o&&__o.__r)return __o.v}}
function kbHandInit(){
 var cv=$("#kbCanvas");if(!cv)return;
 var ctx=cv.getContext("2d");ctx.lineWidth=7;ctx.lineCap="round";ctx.strokeStyle="#191b20";
 var drawing=false,last=null;
 function pos(e){var r=cv.getBoundingClientRect();
  return{x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}}
 cv.addEventListener("pointerdown",function(e){e.preventDefault();drawing=true;kbStrokes++;last=pos(e)});
 cv.addEventListener("pointermove",function(e){if(!drawing)return;e.preventDefault();
  var p=pos(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p});
 ["pointerup","pointerleave","pointercancel"].forEach(function(ev){
  cv.addEventListener(ev,function(){drawing=false})});
}
function handCandidates(){
 var buckets={1:"一乙",2:"人入八十丁厂刀力",3:"大中小山口川工干士万",4:"水火木日月心手文天牛王",
  5:"生田目石白立皮龙电号",6:"羊米虫西早年竹耳衣",7:"豆角饭鸡汤茶酒吧台",8:"鱼香辣锅青金房店单",
  9:"面香饼饺姜蒜葱韭",10:"菜粉家座凉酒席",11:"麻婆黄梅雪清",12:"椒酱醋葱蒜",13:"蟹鲍酱"};
 var key=Math.min(13,Math.max(1,kbStrokes||5));
 var chars=(buckets[key]||"").split("");
 var dishChars=[];
 S.dishes.forEach(function(d){d.name.split("").forEach(function(c){
  if(chars.indexOf(c)>=0&&dishChars.indexOf(c)<0)dishChars.push(c)})});
 return dishChars.concat(chars.filter(function(c){return dishChars.indexOf(c)<0})).slice(0,12)}
function kbSyncValue(){var v=$("#kbValue");
 if(v&&kbTarget)v.textContent=(kbTarget.value||"0")+(kbDotPending?".":"")}
function __fsc101978(__fsL101977){
if(__fsL101977.text==="."){
   if(!kbAllowDecimal(__fsL101977.el)||kbDotPending||String(__fsL101977.el.value).indexOf(".")>=0)return {__r:1,v:undefined};
   kbDotPending=true;__fsL101977.el.focus();kbSyncValue();return {__r:1,v:undefined};}
if(kbDotPending&&/^[0-9]$/.test(__fsL101977.text)){
   __fsL101977.text="."+__fsL101977.text;kbDotPending=false;
   if(!__fsL101977.el.value){__fsL101977.el.value="0";__fsL101977.start=1;__fsL101977.end=1}}
if(/^[0-9]+$/.test(__fsL101977.text)&&__fsL101977.el.value==="0"&&__fsL101977.start===1&&__fsL101977.end===1){
   __fsL101977.el.value="";__fsL101977.start=0;__fsL101977.end=0}
}
function __fsc101979(__fsL101977){
if(__fsL101977.el.maxLength>0&&__fsL101977.el.value.length-(__fsL101977.end-__fsL101977.start)+__fsL101977.text.length>__fsL101977.el.maxLength)return {__r:1,v:undefined};
}
function __fsc101981(__fsL101977){
if(!kbTarget)return {__r:1,v:undefined};
__fsL101977.el=(kbTarget);__fsL101977.start=(__fsL101977.el.selectionStart==null?__fsL101977.el.value.length:__fsL101977.el.selectionStart);__fsL101977.end=(__fsL101977.el.selectionEnd==null?__fsL101977.el.value.length:__fsL101977.el.selectionEnd);
if(kbMode==="num"){var __fso101980=__fsc101978(__fsL101977);if(!__fso101980)__fso101980=__fsc101979(__fsL101977);if(__fso101980&&(__fso101980.__r||__fso101980.__b||__fso101980.__c))return __fso101980;}
__fsL101977.el.value=__fsL101977.el.value.slice(0,__fsL101977.start)+__fsL101977.text+__fsL101977.el.value.slice(__fsL101977.end);
__fsL101977.start+=__fsL101977.text.length;
__fsL101977.el.dispatchEvent(new Event("input",{bubbles:true}));
try{__fsL101977.el.setSelectionRange(__fsL101977.start,__fsL101977.start)}catch(err){}
__fsL101977.el.focus();
kbSyncValue()
}
function kbInsert(text){var __fsL101977={__this:this,__args:arguments};__fsL101977.text=text;var __hs=[__fsc101981];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101977);if(__o&&__o.__r)return __o.v}}
function kbHide(){var kb=$("#kb");kb.classList.remove("show");kb.classList.remove("follow");kb.style.left=kb.style.top=kb.style.bottom=kb.style.transform=kb.style.maxHeight=kb.style.overflowY="";kbTarget=null;kbComp="";kbDotPending=false;document.body.style.paddingBottom=""}
document.addEventListener("focusin",function(e){
 var _kb=$("#kb");
 if(_kb&&_kb.classList.contains("show")&&e.target&&e.target!==kbTarget
  &&(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA")
  &&["password","hidden","checkbox","radio","file","date","time","color","range"].indexOf(e.target.type||"text")<0){
  kbTarget=e.target;kbComp="";kbDotPending=false;
  var _num=kbIsNumeric(e.target);
  if(_num!==(kbMode==="num")){kbMode=_num?"num":(S.settings.ime||"pinyin");kbRender()}
  else kbPlace();
  return}
 if(kbShouldShow(e.target)){kbTarget=e.target;kbComp="";kbStrokes=0;kbDotPending=false;
  kbMode=kbIsNumeric(e.target)?"num":(S.settings.ime||"pinyin");
  kbRender()}
});
document.addEventListener("focusout",function(){
 setTimeout(function(){if(kbDragging)return;if(kbTarget&&document.activeElement!==kbTarget
  &&document.activeElement!==$("#kbLang"))kbHide()},250)});
/* ---------- 搜索栏末尾键盘图标：所有搜索栏配快速键盘 ---------- */
function __fsc101983(__fsL101982){
if(!__fsL101982.el||__fsL101982.el.tagName!=="INPUT")return {__r:1,v:(false)};
if(__fsL101982.el.disabled||__fsL101982.el.readOnly)return {__r:1,v:(false)};
if(/^(login-mid|login-account|login-pass)$/.test(__fsL101982.el.id||""))
  return {__r:1,v:(!(__fsL101982.el.dataset&&__fsL101982.el.dataset.kbBtn))};
if(["password","hidden","checkbox","radio","file","date","time","color","range"].indexOf(__fsL101982.el.type||"text")>=0)return {__r:1,v:(false)};
if(__fsL101982.el.dataset&&__fsL101982.el.dataset.kbBtn)return {__r:1,v:(false)};
}
function __fsc101984(__fsL101982){
if(__fsL101982.el.closest&&__fsL101982.el.closest("#kb"))return {__r:1,v:(false)};
if(/^(login-|mp-|grp-login|cloud-login)/.test(__fsL101982.el.id||""))return {__r:1,v:(false)};
__fsL101982.t=((__fsL101982.el.id||"")+" "+(__fsL101982.el.className||"")+" "+(__fsL101982.el.placeholder||"")+" "
  +(__fsL101982.el.getAttribute&&__fsL101982.el.getAttribute("aria-label")||""));
if(__fsL101982.el.type==="search")return {__r:1,v:(true)};
if(/搜|查询|筛选|查找|过滤|关键词/.test(__fsL101982.t))return {__r:1,v:(true)};
if(/search|filter/i.test(__fsL101982.t))return {__r:1,v:(true)};
}
function __fsc101985(__fsL101982){
if(__fsL101982.el.classList&&(__fsL101982.el.classList.contains("td-r-name")||__fsL101982.el.classList.contains("tp-r-name")))return {__r:1,v:(true)};
if(/(^|[-_])q$|Q$/.test(__fsL101982.el.id||""))return {__r:1,v:(true)};
if(__fsL101982.el.hasAttribute&&__fsL101982.el.hasAttribute("data-mem-q"))return {__r:1,v:(true)};
return {__r:1,v:(false)};
}
function kbIsSearch(el){var __fsL101982={__this:this,__args:arguments};__fsL101982.el=el;var __hs=[__fsc101983,__fsc101984,__fsc101985];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101982);if(__o&&__o.__r)return __o.v}}
function kbOpenFor(el){
 var kb=$("#kb");
 if(kbTarget===el&&kb.classList.contains("show")){kbHide();return}
 kbTarget=el;kbComp="";kbStrokes=0;kbDotPending=false;
 kbMode=(el.type==="number"||el.type==="tel"||/^(login-mid|login-account|login-pass)$/.test(el.id||"")
  ||/^(numeric|decimal|tel)$/.test(el.getAttribute("inputmode")||""))?"num":((S&&S.settings&&S.settings.ime)||"pinyin");
 try{el.focus()}catch(err){}
 kbRender()}
var KB_ICON='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2.5"/><path stroke-width="2.4" d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01"/><path d="M9 14h6"/></svg>';
function kbDecorate(){
 document.querySelectorAll("input").forEach(function(el){
  if(!kbIsSearch(el))return;
  if(!el.parentNode)return;
  if(el.parentNode.classList&&el.parentNode.classList.contains("kb-wrap"))return;
  var wrap=document.createElement("span");wrap.className="kb-wrap";
  if(el.classList.contains("grow")){wrap.classList.add("grow");el.classList.remove("grow")}
  if(el.style.width){wrap.style.width=el.style.width;el.style.width="100%"}
  if(el.style.flex){wrap.style.flex=el.style.flex;el.style.flex=""}
  if(el.style.margin){wrap.style.margin=el.style.margin;el.style.margin="0"}
  if(el.style.minWidth){wrap.style.minWidth=el.style.minWidth}
  var _kbHadFocus=document.activeElement===el;
  var _kbSel=null;try{_kbSel=[el.selectionStart,el.selectionEnd]}catch(e){}
  el.parentNode.insertBefore(wrap,el);wrap.appendChild(el);
  if(_kbHadFocus){try{el.focus();
   if(_kbSel&&el.setSelectionRange)el.setSelectionRange(_kbSel[0],_kbSel[1])}catch(e){}}
  var b=document.createElement("button");
  b.type="button";b.className="kb-open";b.title="快速键盘";
  b.setAttribute("aria-label","快速键盘");b.innerHTML=KB_ICON;
  b.addEventListener("pointerdown",function(e){
   e.preventDefault();e.stopPropagation();kbOpenFor(el)});
  wrap.appendChild(b);el.dataset.kbBtn="1"})}
var kbDecPending=false;
function kbDecorateSoon(){
 if(kbDecPending)return;kbDecPending=true;
 requestAnimationFrame(function(){kbDecPending=false;kbDecorate()})}
if(window.MutationObserver&&document.body){
 new MutationObserver(function(muts){
  for(var i=0;i<muts.length;i++)if(muts[i].addedNodes.length){kbDecorateSoon();return}
 }).observe(document.body,{childList:true,subtree:true})}
kbDecorate();
function __fsc101987(__fsL101986){
__fsL101986.b=(__fsL101986.e.target.closest("[data-kb]"));
if(!__fsL101986.b)return {__r:1,v:undefined};
__fsL101986.e.preventDefault();
__fsL101986.act=(__fsL101986.b.getAttribute("data-kb"));__fsL101986.v=(__fsL101986.b.getAttribute("data-v")||"");
if(__fsL101986.act==="close"||__fsL101986.act==="done"){
  if(kbTarget){if(__fsL101986.act==="done"){kbTarget.dispatchEvent(new Event("change",{bubbles:true}));
   __fsL101986.sb=(kbTarget.id==="dishSearch"?document.querySelector('[data-act="search-dish"]')
    :kbTarget.id==="fastSearch"?document.querySelector('[data-act="fast-search"]'):null);
   if(__fsL101986.sb)setTimeout(function(){__fsL101986.sb.click()},0)}
   kbTarget.blur()}kbHide();return {__r:1,v:undefined};}
if(!kbTarget)return {__r:1,v:undefined};
if(__fsL101986.act==="quick"){kbDotPending=false;
  __fsL101986.qv=(Math.round(((parseFloat(kbTarget.value)||0)+(parseFloat(__fsL101986.v)||0))*100)/100);
  kbTarget.value=String(__fsL101986.qv);
  kbTarget.dispatchEvent(new Event("input",{bubbles:true}));
  kbTarget.focus();kbSyncValue();return {__r:1,v:undefined};}
if(__fsL101986.act==="cand"){kbComp="";kbInsert(__fsL101986.v);kbRender();return {__r:1,v:undefined};}
}
function __fsc101988(__fsL101986){
if(__fsL101986.act==="phrase"){kbInsert(__fsL101986.v);return {__r:1,v:undefined};}
if(__fsL101986.act==="hand-clear"){kbStrokes=0;kbRender();return {__r:1,v:undefined};}
if(__fsL101986.act==="hand-recog"){
  __fsL101986.box=($("#handCands"));
  if(__fsL101986.box)__fsL101986.box.innerHTML='<span class="comp">'+kbStrokes+' 画</span>'
   +handCandidates().map(function(c){
     return '<button data-kb="cand" data-v="'+c+'">'+c+"</button>"}).join("");
  return {__r:1,v:undefined};}
if(__fsL101986.act==="clear"){kbComp="";kbDotPending=false;kbTarget.value="";
  kbTarget.dispatchEvent(new Event("input",{bubbles:true}));
  if(kbMode==="num"){kbTarget.focus();kbSyncValue()}else kbRender(),kbTarget.focus();return {__r:1,v:undefined};}
if(__fsL101986.act==="space"){
  if((kbMode==="pinyin"||kbMode==="shuangpin"||kbMode==="wubi")&&kbComp){
   __fsL101986.c=(kbCandidates()[0]);kbComp="";if(__fsL101986.c)kbInsert(__fsL101986.c.t);kbRender();return {__r:1,v:undefined};}
  kbInsert(" ");return {__r:1,v:undefined};}
}
function __fsc101989(__fsL101986){
if(__fsL101986.act==="key"){
  if(__fsL101986.v==="⌫"){
   if(kbDotPending){kbDotPending=false;kbTarget.focus();kbSyncValue();return {__r:1,v:undefined};}
   if(kbComp){kbComp=kbComp.slice(0,-1);kbRender();kbTarget.focus();return {__r:1,v:undefined};}
   __fsL101986.el=(kbTarget);__fsL101986.st=(__fsL101986.el.selectionStart==null?__fsL101986.el.value.length:__fsL101986.el.selectionStart);__fsL101986.en=(__fsL101986.el.selectionEnd==null?__fsL101986.el.value.length:__fsL101986.el.selectionEnd);
   if(__fsL101986.st>0){__fsL101986.nv=(__fsL101986.el.value.slice(0,__fsL101986.st-1)+__fsL101986.el.value.slice(__fsL101986.en));__fsL101986.st--;
    if(__fsL101986.nv.slice(-1)==="."){__fsL101986.nv=__fsL101986.nv.slice(0,-1);kbDotPending=true;__fsL101986.st=__fsL101986.nv.length}
    __fsL101986.el.value=__fsL101986.nv}
   __fsL101986.el.dispatchEvent(new Event("input",{bubbles:true}));
   try{__fsL101986.el.setSelectionRange(__fsL101986.st,__fsL101986.st)}catch(err){}
   __fsL101986.el.focus();kbSyncValue();return {__r:1,v:undefined};}
  if((kbMode==="pinyin"||kbMode==="shuangpin"||kbMode==="wubi")&&/^[a-z]$/.test(__fsL101986.v)){
   kbComp+=__fsL101986.v;kbRender();kbTarget.focus();return {__r:1,v:undefined};}
  kbInsert(__fsL101986.v);return {__r:1,v:undefined};}
}
$("#kb").addEventListener("pointerdown",function (e){var __fsL101986={__this:this,__args:arguments};__fsL101986.e=e;var __hs=[__fsc101987,__fsc101988,__fsc101989];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101986);if(__o&&__o.__r)return __o.v}});

document.addEventListener("change",function(e){
 if(e.target&&e.target.id==="screen-kb-mode"){
  S.settings.screenKb=e.target.value;save();
  if(e.target.value==="off")kbHide();
  toast("屏幕键盘："+e.target.options[e.target.selectedIndex].text)}});
/* ---------- 做法/口味：分类收在弹窗里选，外面不乱显示 ---------- */
var NOTE_GROUPS_BASE=[
 ["辣度",["不辣","微辣","少辣","中辣","特辣","加辣"]],
 ["忌口",["不要香菜","不要葱","不要姜","不要蒜","免葱姜蒜","不要花生","海鲜过敏","不要孜然","不要辣椒面"]],
 ["口味",["清淡","少盐","少油","多醋","多糖","重口"]],
 ["做法",["多放葱","煮软一点","炒脆一点","汤多一点","干一点","切小块"]],
 ["上菜",["打包","先上","后上","一起上","加急"]]];
function noteGroups(){
 var m=S.store.mode;
 if(m==="奶茶")return[["甜度",["全糖","七分糖","五分糖","三分糖","无糖"]],
  ["冰量",["正常冰","少冰","去冰","温热","热饮"]],
  ["加料",["加珍珠","加椰果","加布丁","加奶盖","加芋圆"]],
  ["杯型",["中杯","大杯"]],["上菜",["打包","堂食","加急"]]];
 if(m==="咖啡")return[["杯型",["中杯","大杯","超大杯"]],
  ["温度",["热","温热","正常冰","少冰","去冰"]],
  ["糖度",["无糖","少糖","标准糖","多糖"]],
  ["浓度",["标准浓度","加一份浓缩","低因"]],
  ["奶类",["牛奶","燕麦奶","豆奶","去奶"]],
  ["加料",["加奶油","加焦糖糖浆","加香草糖浆","加珍珠"]],
  ["上菜",["打包","堂食","加急"]]];
 if(m==="火锅")return[["锅底",["清汤锅","麻辣锅","鸳鸯锅","番茄锅","菌汤锅"]],
  ["辣度",["微辣","少辣","中辣","特辣"]],
  ["蘸料",["油碟","干碟","麻酱碟","不要蘸料"]],
  ["忌口",["不要香菜","不要葱","免葱姜蒜"]],["上菜",["先上锅底","一起上","加急"]]];
 if(m==="烧烤")return[["辣度",["不辣","微辣","少辣","中辣","特辣"]],
  ["烤法",["烤脆一点","烤嫩一点","多放孜然","少放盐","多放辣椒面"]],
  ["忌口",["不要香菜","不要葱","免葱姜蒜","不要孜然","不要辣椒面"]],["上菜",["打包","先上","一起上","加急"]]];
 if(m==="酒吧")return[["喝法",["纯饮","加冰","加水","调酒"]],
  ["冰量",["正常冰","少冰","去冰"]],
  ["存酒",["存酒","开瓶","整瓶上"]],["上菜",["先上","一起上","加急"]]];
 if(m==="零售")return[["包装",["打包","礼盒装","散称"]],
  ["上菜",["自提","加急"]]];
 return NOTE_GROUPS_BASE}
var TASTE_GROUP_NAMES=["辣度","忌口","口味","甜度","冰量","加料","锅底","蘸料","喝法","糖度","温度","浓度","奶类"];
function tasteGroups(){return noteGroups().filter(function(g){
 return TASTE_GROUP_NAMES.indexOf(g[0])>=0})}
function methodGroups(){
 var gs=noteGroups().filter(function(g){return TASTE_GROUP_NAMES.indexOf(g[0])<0});
 var custom=(S.settings.customMethods||[]).filter(Boolean);
 if(custom.length){
  var done=false;
  gs=gs.map(function(g){
   if(!done&&(g[0]==="做法"||g[0]==="烤法")){done=true;return[g[0],g[1].concat(custom)]}
   return g});
  if(!done)gs=[["自定义做法",custom]].concat(gs)}
 return gs}
function noteKnown(){
 var taste={},method={};
 tasteGroups().forEach(function(g){g[1].forEach(function(n){taste[n]=1})});
 (S.settings.customTastes||[]).filter(Boolean).forEach(function(n){taste[n]=1});
 methodGroups().forEach(function(g){g[1].forEach(function(n){method[n]=1})});
 return{taste:taste,method:method}}
function noteParts(it){
 var k=noteKnown(),out={taste:[],method:[],custom:[]};
 (it.note||"").split(/[\s·，,；;]+/).filter(Boolean).forEach(function(w){
  if(k.taste[w])out.taste.push(w);
  else if(k.method[w])out.method.push(w);
  else out.custom.push(w)});
 return out}
function noteCount(it,kind){var p=noteParts(it);
 return kind==="taste"?p.taste.length:p.method.length+p.custom.length}
function noteModal(it,ctx,kind){
 kind=kind==="taste"?"taste":"method";
 var groups=kind==="taste"?tasteGroups():methodGroups();
 var parts=noteParts(it),picked={};
 (kind==="taste"?parts.taste:parts.method).forEach(function(w){picked[w]=1});
 var customMethods=S.settings.customMethods||[];
 var customTastes=S.settings.customTastes||[];
 showModal("<h2>"+(kind==="taste"?"口味":"做法")+" · "+esc(it.name)+"</h2>"
  +groups.map(function(g,gi){
    return '<div class="note-group"><b>'+g[0]+'</b><div class="note-chips">'
     +g[1].map(function(n){
       var isCustom=kind==="method"&&customMethods.indexOf(n)>=0;
       return '<button class="note-chip'+(picked[n]?" on":"")
       +'" data-act="note-chip" data-n="'+esc(n)+'" data-g="'+gi+'"'
       +(["辣度","甜度","冰量","杯型","锅底","喝法","存酒","包装","温度","糖度","浓度","奶类"].indexOf(g[0])>=0?' data-single="1"':"")
       +' aria-pressed="'+!!picked[n]+'">'+esc(n)
       +(isCustom?'<span data-act="method-del" data-ctx="'+ctx+'" data-k="'+esc(it.key)
         +'" data-n="'+esc(n)+'" title="删除这个自定义做法" style="margin-left:7px;opacity:.75">✕</span>':"")
       +"</button>"}).join("")
     +"</div></div>"}).join("")
  +(kind==="taste"
    ?'<div class="note-group"><b>自定义口味</b>'
     +(customTastes.length?'<div class="note-chips" style="margin-bottom:8px">'
       +customTastes.map(function(n){
         return '<button class="note-chip'+(picked[n]?" on":"")
         +'" data-act="note-chip" data-n="'+esc(n)+'" aria-pressed="'+!!picked[n]+'">'+esc(n)
         +'<span data-act="taste-del" data-ctx="'+ctx+'" data-k="'+esc(it.key)
         +'" data-n="'+esc(n)+'" title="删除这个自定义口味" style="margin-left:7px;opacity:.75">✕</span></button>'}).join("")
       +'</div>':"")
     +'<div class="row">'
     +'<input id="taste-new" class="grow" placeholder="自己编辑，如 少放花椒" aria-label="自定义口味">'
     +'<button class="btn pri" data-act="taste-add" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">添加</button></div>'
     +'</div>'
    :kind==="method"
    ?'<div class="note-group"><b>自定义做法</b><div class="row">'
     +'<input id="method-new" class="grow" placeholder="新做法" aria-label="自定义做法">'
     +'<button class="btn pri" data-act="method-add" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">添加</button></div>'
     +'</div>'
     +'<label class="f"><span>备注</span><input id="note-text" value="'
     +esc(parts.custom.join(" "))+'" placeholder=""></label>'
    :"")
  +'<div class="foot"><button class="btn" data-act="note-clear" data-kind="'+kind+'" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">清空'+(kind==="taste"?"口味":"做法")+'</button>'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="note-save" data-kind="'+kind+'" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">保存</button></div>',true)}
