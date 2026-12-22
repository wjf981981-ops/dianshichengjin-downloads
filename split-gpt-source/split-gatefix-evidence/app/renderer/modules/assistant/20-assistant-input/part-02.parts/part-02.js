function kbIsSearchBar(el){
 if(!el||el.tagName!=="INPUT")return false;
 if(/^(login-|mp-|grp-login|cloud-login)/.test(el.id||""))return false;
 if(el.type==="search")return true;
 var t=((el.id||"")+" "+(el.className||"")+" "+(el.placeholder||"")+" "
  +(el.getAttribute&&el.getAttribute("aria-label")||""));
 return /搜|查询|筛选|查找|过滤|关键词|search|filter/i.test(t)||el.hasAttribute&&el.hasAttribute("data-mem-q")}
var kbDragPos=null,kbDragging=false;
try{var _kbp=JSON.parse(localStorage.getItem("dscj-kb-pos")||"null");
 if(_kbp&&isFinite(_kbp.x)&&isFinite(_kbp.y))kbDragPos=_kbp}catch(e){}
function kbApplySaved(kb){
 if(!kbDragPos)return false;
 kb.classList.add("follow");kb.classList.remove("bottom");
 var w=kb.offsetWidth||420,h=kb.offsetHeight||360;
 var left=Math.min(Math.max(0,kbDragPos.x),Math.max(0,window.innerWidth-w));
 var top=Math.min(Math.max(0,kbDragPos.y),Math.max(0,window.innerHeight-h));
 kb.style.left=left+"px";kb.style.top=top+"px";kb.style.bottom="auto";kb.style.transform="none";
 kb.style.maxHeight=Math.max(180,window.innerHeight-top-8)+"px";kb.style.overflowY="auto";
 document.body.style.paddingBottom="";return true}
function kbPlace(){
 var kb=$("#kb");if(!kb||!kbTarget||!kb.classList.contains("show"))return;
 if(kbApplySaved(kb))return;
 /* 点菜页键盘（选会员手机号/搜菜/金额数量等）移到右下菜单卡中间：
    以右侧菜单区 .order-main 为准水平居中、垂直落在菜单区下半部中间，
    不挡左侧购物车和顶部搜索栏（老公2026-12-20照片要求） */
 var _menu=document.querySelector(".orderwrap .order-main,.fast3 .order-main");
 var _inOrder=kbTarget.closest&&kbTarget.closest(".orderwrap,.fast3");
 if(_menu&&_inOrder){
  var mr=_menu.getBoundingClientRect();
  if(mr.width>200&&mr.height>200){
   var anchor0=(kbTarget.closest&&kbTarget.closest(".kb-wrap"))||kbTarget;
   var ar=anchor0.getBoundingClientRect();
   kb.classList.add("follow");kb.classList.remove("bottom");
   var _tip0=document.getElementById("dscjTip");if(_tip0)_tip0.classList.remove("show");
   var w0=kb.offsetWidth||Math.min(640,window.innerWidth*.96);
   var h0=kb.offsetHeight||360;
   var left0=mr.left+(mr.width-w0)/2;
   left0=Math.min(Math.max(8,left0),Math.max(8,window.innerWidth-w0-8));
   /* 中心点落在菜单区约62%高度处（右下菜单卡中间），且不压顶部搜索栏、不出屏底 */
   var top0=mr.top+mr.height*0.62-h0/2;
   top0=Math.max(top0,Math.min(ar.bottom+8,window.innerHeight-h0-8));
   top0=Math.min(Math.max(8,top0),Math.max(8,window.innerHeight-h0-8));
   kb.style.left=left0+"px";kb.style.top=top0+"px";kb.style.bottom="auto";kb.style.transform="none";
   kb.style.maxHeight=Math.max(180,window.innerHeight-top0-8)+"px";kb.style.overflowY="auto";
   document.body.style.paddingBottom="";
   return}}
 if(!kbIsSearchBar(kbTarget)){
  kb.classList.remove("follow");
  kb.style.left=kb.style.top=kb.style.bottom=kb.style.transform=kb.style.maxHeight=kb.style.overflowY="";
  return}
 var anchor=(kbTarget.closest&&kbTarget.closest(".kb-wrap"))||kbTarget;
 var r=anchor.getBoundingClientRect();
 kb.classList.add("follow");kb.classList.remove("bottom");
 var _tip=document.getElementById("dscjTip");if(_tip)_tip.classList.remove("show");
 var w=kb.offsetWidth||Math.min(640,window.innerWidth*.96);
 var left=Math.min(Math.max(8,r.left),Math.max(8,window.innerWidth-w-8));
 var top=r.bottom+6;
 kb.style.left=left+"px";kb.style.top=top+"px";kb.style.bottom="auto";kb.style.transform="none";
 kb.style.maxHeight=Math.max(180,window.innerHeight-top-8)+"px";kb.style.overflowY="auto";
 document.body.style.paddingBottom=""}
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
function kbRender(){
 var kb=$("#kb");if(!kbTarget){kb.classList.remove("show");return}
 var label=(kbTarget.placeholder||kbTarget.id||"输入")+"";
 var h='<div class="kb-head"><span class="kb-grip" title="按住拖动键盘">⠿</span><b>'+esc(label)+'</b>'
  +'<select id="kbLang" aria-label="输入法语言">'
  +KB_LANGS.map(function(l){return '<option value="'+l[0]+'" '+(kbMode===l[0]?"selected":"")+">"+l[1]+"</option>"}).join("")
  +"</select>"
  +'<button data-kb="close" style="padding:5px 13px;min-height:34px">收起 ✕</button></div>';
 if(kbMode==="pinyin"||kbMode==="shuangpin"||kbMode==="wubi"){
  var cands=kbCandidates();
  if(kbComp)h+='<div class="kb-cands"><span class="comp">'+esc(kbComp)+"</span>"
     +cands.map(function(c){return '<button data-kb="cand" data-v="'+esc(c.t)+'"'
       +(c.dish?' class="dish-cand"':"")+">"+esc(c.t)
       +(c.dish&&c.price!=null?' '+c.price:"")+"</button>"}).join("")
     +(cands.length?"":'<span class="muted">无候选</span>')
   +"</div>";
 }
 if(kbMode==="num"){
  var decOk=kbAllowDecimal(kbTarget);
  h+='<div class="kb-value" id="kbValue">'+esc(kbTarget.value||"0")+'</div>';
  if(kbIsAmount(kbTarget)){
   h+='<div class="kb-row" style="grid-template-columns:repeat(4,1fr)">'
    +[100,50,20,10].map(function(a){
      return '<button class="kb-quick" data-kb="quick" data-v="'+a+'">+'+a+'</button>'}).join("")
    +'</div>'}
  [["1","2","3","⌫"],["4","5","6","clear"],["7","8","9","."],
   ["00","0","done"]].forEach(function(r){
   h+='<div class="kb-row" style="grid-template-columns:repeat(4,1fr)">'
    +r.map(function(k){
      if(k==="⌫")return '<button class="kb-del" data-kb="key" data-v="⌫" aria-label="退格">⌫</button>';
      if(k==="clear")return '<button data-kb="clear">清空</button>';
      if(k==="done")return '<button class="fn" data-kb="done" style="grid-column:span 2">确认 ✓</button>';
      if(k==="."&&!decOk)return '<button disabled aria-label="小数点">.</button>';
      return '<button data-kb="key" data-v="'+k+'">'+k+'</button>'}).join("")
    +'</div>'});
 }else if(kbMode==="hand"){
  h+='<canvas id="kbCanvas" width="900" height="260"></canvas>'
   +'<div class="kb-cands" id="handCands"><span class="muted">手写</span></div>'
   +'<div class="kb-row" style="grid-template-columns:1fr 1fr 1fr">'
   +'<button data-kb="hand-clear">清除重写</button>'
   +'<button class="fn" data-kb="hand-recog">识别</button>'
   +'<button data-kb="key" data-v="⌫">⌫ 删除</button></div>';
 }else{
  var rows;
  if(kbMode==="num")rows=[["1","2","3"],["4","5","6"],["7","8","9"],[".","0","⌫"]];
  else if(kbMode==="ja")rows=[
   ["あ","い","う","え","お","か","き","く","け","こ"],
   ["さ","し","す","せ","そ","た","ち","つ","て","と"],
   ["な","に","ぬ","ね","の","は","ひ","ふ","へ","ほ","⌫"],
   ["ま","み","む","め","も","や","ゆ","よ","ら","り","る"]];
  else if(kbMode==="ko")rows=[
   ["ㄱ","ㄴ","ㄷ","ㄹ","ㅁ","ㅂ","ㅅ","ㅇ","ㅈ","ㅊ"],
   ["ㅋ","ㅌ","ㅍ","ㅎ","ㅏ","ㅑ","ㅓ","ㅕ","ㅗ","ㅛ"],
   ["ㅜ","ㅠ","ㅡ","ㅣ","ㅐ","ㅔ","⌫"]];
  else rows=[["q","w","e","r","t","y","u","i","o","p"],
   ["a","s","d","f","g","h","j","k","l"],
   ["z","x","c","v","b","n","m","⌫"]];
  rows.forEach(function(r){
   h+='<div class="kb-row" style="grid-template-columns:repeat('+r.length+',1fr)">'
    +r.map(function(k){return '<button data-kb="key" data-v="'+k+'">'+k+"</button>"}).join("")+"</div>"});
 }
 if(kbMode!=="num"){
  h+='<div class="kb-row" style="grid-template-columns:1fr 2fr 1fr">'
   +'<button data-kb="clear">清空</button><button data-kb="space">空格 / 选首选</button>'
   +'<button class="fn" data-kb="done">完成 ✓</button></div>'}
 kb.innerHTML=h;kb.className="show bottom"+(kbMode==="num"?" kb-num-mode":"");
 kbPlace();
 if(!kb.classList.contains("follow"))document.body.style.paddingBottom=(kb.offsetHeight+10)+"px";
 var sel=$("#kbLang");
 if(sel)sel.addEventListener("change",function(){
  kbMode=sel.value;kbComp="";kbStrokes=0;
  if(kbMode!=="num"){S.settings.ime=kbMode;save()}
  kbRender();if(kbTarget)kbTarget.focus()});
 if(kbMode==="hand")kbHandInit();
}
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
function kbInsert(text){
 if(!kbTarget)return;
 var el=kbTarget,start=el.selectionStart==null?el.value.length:el.selectionStart,
     end=el.selectionEnd==null?el.value.length:el.selectionEnd;
 if(kbMode==="num"){
  if(text==="."){
   if(!kbAllowDecimal(el)||kbDotPending||String(el.value).indexOf(".")>=0)return;
   kbDotPending=true;el.focus();kbSyncValue();return}
  if(kbDotPending&&/^[0-9]$/.test(text)){
   text="."+text;kbDotPending=false;
   if(!el.value){el.value="0";start=1;end=1}}
  if(/^[0-9]+$/.test(text)&&el.value==="0"&&start===1&&end===1){
   el.value="";start=0;end=0}
  if(el.maxLength>0&&el.value.length-(end-start)+text.length>el.maxLength)return}
 el.value=el.value.slice(0,start)+text+el.value.slice(end);
 start+=text.length;
 el.dispatchEvent(new Event("input",{bubbles:true}));
 try{el.setSelectionRange(start,start)}catch(err){}
 el.focus();kbSyncValue()}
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
function kbIsSearch(el){
 if(!el||el.tagName!=="INPUT")return false;
 if(el.disabled||el.readOnly)return false;
 /* 登录界面三个框也放那个键盘：末尾图标点开数字键盘（商户ID/账号/密码） */
 if(/^(login-mid|login-account|login-pass)$/.test(el.id||""))
  return !(el.dataset&&el.dataset.kbBtn);
 if(["password","hidden","checkbox","radio","file","date","time","color","range"].indexOf(el.type||"text")>=0)return false;
 if(el.dataset&&el.dataset.kbBtn)return false;
 if(el.closest&&el.closest("#kb"))return false;
 if(/^(login-|mp-|grp-login|cloud-login)/.test(el.id||""))return false;
 var t=((el.id||"")+" "+(el.className||"")+" "+(el.placeholder||"")+" "
  +(el.getAttribute&&el.getAttribute("aria-label")||""));
 if(el.type==="search")return true;
 if(/搜|查询|筛选|查找|过滤|关键词/.test(t))return true;
 if(/search|filter/i.test(t))return true;
 if(el.classList&&(el.classList.contains("td-r-name")||el.classList.contains("tp-r-name")))return true;
 if(/(^|[-_])q$|Q$/.test(el.id||""))return true;
 if(el.hasAttribute&&el.hasAttribute("data-mem-q"))return true;
 return false}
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
$("#kb").addEventListener("pointerdown",function(e){
 var b=e.target.closest("[data-kb]");if(!b)return;e.preventDefault();
 var act=b.getAttribute("data-kb"),v=b.getAttribute("data-v")||"";
 if(act==="close"||act==="done"){
  if(kbTarget){if(act==="done"){kbTarget.dispatchEvent(new Event("change",{bubbles:true}));
   var sb=kbTarget.id==="dishSearch"?document.querySelector('[data-act="search-dish"]')
    :kbTarget.id==="fastSearch"?document.querySelector('[data-act="fast-search"]'):null;
   if(sb)setTimeout(function(){sb.click()},0)}
   kbTarget.blur()}kbHide();return}
 if(!kbTarget)return;
 if(act==="quick"){kbDotPending=false;
  var qv=Math.round(((parseFloat(kbTarget.value)||0)+(parseFloat(v)||0))*100)/100;
  kbTarget.value=String(qv);
  kbTarget.dispatchEvent(new Event("input",{bubbles:true}));
  kbTarget.focus();kbSyncValue();return}
 if(act==="cand"){kbComp="";kbInsert(v);kbRender();return}
 if(act==="phrase"){kbInsert(v);return}
 if(act==="hand-clear"){kbStrokes=0;kbRender();return}
 if(act==="hand-recog"){
  var box=$("#handCands");
  if(box)box.innerHTML='<span class="comp">'+kbStrokes+' 画</span>'
   +handCandidates().map(function(c){
     return '<button data-kb="cand" data-v="'+c+'">'+c+"</button>"}).join("");
  return}
 if(act==="clear"){kbComp="";kbDotPending=false;kbTarget.value="";
  kbTarget.dispatchEvent(new Event("input",{bubbles:true}));
  if(kbMode==="num"){kbTarget.focus();kbSyncValue()}else kbRender(),kbTarget.focus();return}
 if(act==="space"){
  if((kbMode==="pinyin"||kbMode==="shuangpin"||kbMode==="wubi")&&kbComp){
   var c=kbCandidates()[0];kbComp="";if(c)kbInsert(c.t);kbRender();return}
  kbInsert(" ");return}
 if(act==="key"){
  if(v==="⌫"){
   if(kbDotPending){kbDotPending=false;kbTarget.focus();kbSyncValue();return}
   if(kbComp){kbComp=kbComp.slice(0,-1);kbRender();kbTarget.focus();return}
   var el=kbTarget,st=el.selectionStart==null?el.value.length:el.selectionStart,
       en=el.selectionEnd==null?el.value.length:el.selectionEnd;
   if(st>0){var nv=el.value.slice(0,st-1)+el.value.slice(en);st--;
    if(nv.slice(-1)==="."){nv=nv.slice(0,-1);kbDotPending=true;st=nv.length}
    el.value=nv}
   el.dispatchEvent(new Event("input",{bubbles:true}));
   try{el.setSelectionRange(st,st)}catch(err){}
   el.focus();kbSyncValue();return}
  if((kbMode==="pinyin"||kbMode==="shuangpin"||kbMode==="wubi")&&/^[a-z]$/.test(v)){
   kbComp+=v;kbRender();kbTarget.focus();return}
  kbInsert(v);return}
});

document.addEventListener("change",function(e){
 if(e.target&&e.target.id==="screen-kb-mode"){
  S.settings.screenKb=e.target.value;save();
  if(e.target.value==="off")kbHide();
  toast("屏幕键盘："+e.target.options[e.target.selectedIndex].text)}});
/* ---------- 做法/口味：分类收在弹窗里选，外面不乱显示 ---------- */
