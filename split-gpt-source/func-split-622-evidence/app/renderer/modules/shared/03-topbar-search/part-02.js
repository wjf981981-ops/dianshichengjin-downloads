/* split-deep2: modules/shared/03-topbar-search.js 第802-1592行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
window.assistNameSizeSave=function(v){
 if(!S.theme)S.theme={};S.theme.assistantNameSize=parseInt(v,10)||16;
 save();applyCat();toast("名字字号已保存："+assistantNameSize())};
/* 小助手动物：猫/狗/兔/熊猫/狐狸/熊/猪/企鹅/虎，全身 SVG 共用 cat-* 类名，
   眨眼摇尾抖耳溜达表情打扮动画全部沿用；选择存 S.theme.assistantAnimal */
var ASSIST_ANIMALS=[["cat","小猫"],["dog","小狗"],["rabbit","小兔子"],["panda","熊猫"],
 ["fox","小狐狸"],["bear","小熊"],["pig","小猪"],["penguin","小企鹅"],["tiger","小老虎"]];
function assistantAnimalId(){var id=S.theme&&S.theme.assistantAnimal;
 return ASSIST_ANIMALS.some(function(a){return a[0]===id})?id:"cat"}
function assistantAnimalName(id){var a=ASSIST_ANIMALS.filter(function(x){return x[0]===id})[0];
 return a?a[1]:"小猫"}
function __fsc105672(__fsL105671){
__fsL105671.C=({
  cat:{b:"#f59a23",d:"#b45f06",belly:"#fff3dd",inner:"#ffb3ab",nose:"#e56b7a",ear:"point",tail:"cat"},
  dog:{b:"#d29a5b",d:"#8a5a2b",belly:"#fff1dc",inner:"#8a5a2b",nose:"#33302c",ear:"floppy",tail:"dog"},
  rabbit:{b:"#f4f1ea",d:"#b3aa9c",belly:"#ffffff",inner:"#ffb3c8",nose:"#e56b7a",ear:"long",tail:"puff"},
  panda:{b:"#ffffff",d:"#2b2b30",belly:"#ffffff",inner:"#2b2b30",nose:"#2b2b30",ear:"roundblack",tail:"puff",body:"#33333a",limb:"#2b2b30"},
  fox:{b:"#ef7d2e",d:"#b34d12",belly:"#fff6ea",inner:"#7a3d04",nose:"#33302c",ear:"point",tail:"fox"},
  bear:{b:"#a9743f",d:"#6e451f",belly:"#f3ddba",inner:"#e8c39a",nose:"#33302c",ear:"round",tail:"puff"},
  pig:{b:"#ffb7c9",d:"#d97b96",belly:"#ffe3ec",inner:"#ff8fab",nose:"#e56b8a",ear:"fold",tail:"curly"},
  penguin:{b:"#33404f",d:"#1d2733",belly:"#ffffff",inner:"#33404f",nose:"#f59a23",ear:"none",tail:"none",body:"#33404f",limb:"#26313e",face:"#ffffff"},
  tiger:{b:"#f59a23",d:"#8a4b06",belly:"#fff6ea",inner:"#ffb3ab",nose:"#e56b7a",ear:"round",tail:"cat"}
 }[__fsL105671.id]||{});
__fsL105671.body=(__fsL105671.C.body||__fsL105671.C.b);__fsL105671.limb=(__fsL105671.C.limb||__fsL105671.C.b);
__fsL105671.tail=("");
if(__fsL105671.C.tail==="cat")__fsL105671.tail='<g class="cat-tail"><path d="M68 78 q24 2 22 -16 q-1 -11 -10 -13" fill="none" stroke="'+__fsL105671.C.b+'" stroke-width="9" stroke-linecap="round"/><path d="M68 78 q24 2 22 -16 q-1 -11 -10 -13" fill="none" stroke="'+__fsL105671.C.d+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="4 9" opacity=".5"/></g>';
 else if(__fsL105671.C.tail==="dog")__fsL105671.tail='<g class="cat-tail"><path d="M66 80 q22 -2 24 -18" fill="none" stroke="'+__fsL105671.C.b+'" stroke-width="10" stroke-linecap="round"/><circle cx="90" cy="60" r="6" fill="'+__fsL105671.C.belly+'"/></g>';
 else if(__fsL105671.C.tail==="fox")__fsL105671.tail='<g class="cat-tail"><path d="M64 82 q28 4 27 -20 q-1 -14 -13 -16 q8 16 -4 24 q-6 4 -10 12z" fill="'+__fsL105671.C.b+'" stroke="'+__fsL105671.C.d+'" stroke-width="2"/><path d="M78 46 q13 2 13 16 q0 8 -5 13 q-6 -9 -8 -29z" fill="#fff6ea"/></g>';
 else if(__fsL105671.C.tail==="puff")__fsL105671.tail='<g class="cat-tail"><circle cx="72" cy="80" r="9" fill="'+(__fsL105671.id==="panda"?"#ffffff":__fsL105671.C.belly)+'" stroke="'+__fsL105671.C.d+'" stroke-width="2"/></g>';
 else if(__fsL105671.C.tail==="curly")__fsL105671.tail='<g class="cat-tail"><path d="M68 78 q14 0 12 -8 q-2 -7 -8 -5 q-5 2 -2 7" fill="none" stroke="'+__fsL105671.C.d+'" stroke-width="4" stroke-linecap="round"/></g>';
__fsL105671.ears=("");
}
function __fsc105673(__fsL105671){
if(__fsL105671.C.ear==="point")__fsL105671.ears='<path class="cat-ear-l" d="M30 30 L25 9 L45 20 Z" fill="'+__fsL105671.C.b+'" stroke="'+__fsL105671.C.d+'" stroke-width="2" stroke-linejoin="round"/><path class="cat-ear-r" d="M66 30 L71 9 L52 20 Z" fill="'+__fsL105671.C.b+'" stroke="'+__fsL105671.C.d+'" stroke-width="2" stroke-linejoin="round"/><path d="M32 25 L29 15 L40 20 Z" fill="'+__fsL105671.C.inner+'"/><path d="M64 25 L67 15 L56 20 Z" fill="'+__fsL105671.C.inner+'"/>';
 else if(__fsL105671.C.ear==="floppy")__fsL105671.ears='<ellipse class="cat-ear-l" cx="25" cy="38" rx="9" ry="17" fill="'+__fsL105671.C.inner+'" transform="rotate(14 25 38)"/><ellipse class="cat-ear-r" cx="71" cy="38" rx="9" ry="17" fill="'+__fsL105671.C.inner+'" transform="rotate(-14 71 38)"/>';
 else if(__fsL105671.C.ear==="long")__fsL105671.ears='<g class="cat-ear-l"><ellipse cx="37" cy="14" rx="7" ry="17" fill="'+__fsL105671.C.b+'" stroke="'+__fsL105671.C.d+'" stroke-width="2" transform="rotate(-9 37 14)"/><ellipse cx="37" cy="15" rx="3.4" ry="12" fill="'+__fsL105671.C.inner+'" transform="rotate(-9 37 15)"/></g><g class="cat-ear-r"><ellipse cx="59" cy="14" rx="7" ry="17" fill="'+__fsL105671.C.b+'" stroke="'+__fsL105671.C.d+'" stroke-width="2" transform="rotate(9 59 14)"/><ellipse cx="59" cy="15" rx="3.4" ry="12" fill="'+__fsL105671.C.inner+'" transform="rotate(9 59 15)"/></g>';
 else if(__fsL105671.C.ear==="round"||__fsL105671.C.ear==="roundblack"){__fsL105671.ef=(__fsL105671.C.ear==="roundblack"?"#2b2b30":__fsL105671.C.b);
  __fsL105671.ears='<circle class="cat-ear-l" cx="29" cy="24" r="10" fill="'+__fsL105671.ef+'" stroke="'+__fsL105671.C.d+'" stroke-width="2"/><circle class="cat-ear-r" cx="67" cy="24" r="10" fill="'+__fsL105671.ef+'" stroke="'+__fsL105671.C.d+'" stroke-width="2"/><circle cx="29" cy="24" r="4.6" fill="'+__fsL105671.C.inner+'"/><circle cx="67" cy="24" r="4.6" fill="'+__fsL105671.C.inner+'"/>'}
 else if(__fsL105671.C.ear==="fold")__fsL105671.ears='<path class="cat-ear-l" d="M27 28 q-4 -12 8 -13 q10 0 9 10 q-8 5 -17 3z" fill="'+__fsL105671.C.b+'" stroke="'+__fsL105671.C.d+'" stroke-width="2"/><path class="cat-ear-r" d="M69 28 q4 -12 -8 -13 q-10 0 -9 10 q8 5 17 3z" fill="'+__fsL105671.C.b+'" stroke="'+__fsL105671.C.d+'" stroke-width="2"/><path d="M31 24 q-1 -6 5 -6 M65 24 q1 -6 -5 -6" stroke="'+__fsL105671.C.inner+'" stroke-width="3" fill="none" stroke-linecap="round"/>';
__fsL105671.headFill=(__fsL105671.C.face||__fsL105671.C.b);
__fsL105671.extra=("");
if(__fsL105671.id==="dog")__fsL105671.extra='<ellipse cx="60" cy="31" rx="10" ry="8" fill="'+__fsL105671.C.inner+'" opacity=".55"/>';
if(__fsL105671.id==="panda")__fsL105671.extra='<ellipse cx="38" cy="37" rx="7.5" ry="9.5" fill="#2b2b30" transform="rotate(-18 38 37)"/><ellipse cx="58" cy="37" rx="7.5" ry="9.5" fill="#2b2b30" transform="rotate(18 58 37)"/>';
if(__fsL105671.id==="fox")__fsL105671.extra='<path d="M26 40 q4 14 22 17 q18 -3 22 -17 q-10 5 -22 5 q-12 0 -22 -5z" fill="#fff6ea"/>';
if(__fsL105671.id==="tiger")__fsL105671.extra='<path d="M38 21 q2 5 0 8 M48 20 q0 5 0 8 M58 21 q-2 5 0 8 M27 34 l7 2 M69 34 l-7 2" stroke="#33302c" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
if(__fsL105671.id==="cat")__fsL105671.extra='<path d="M40 22 q2 4 0 7 M48 20.5 q0 4.5 0 7.5 M56 22 q-2 4 0 7" stroke="'+__fsL105671.C.d+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
__fsL105671.muzzle=((__fsL105671.id==="penguin")?"":'<ellipse cx="48" cy="48" rx="13" ry="8.5" fill="'+__fsL105671.C.belly+'"/>');
__fsL105671.noseMouth=__fsL105671.noseMouth;
}
function __fsc105674(__fsL105671){
if(__fsL105671.id==="pig")__fsL105671.noseMouth='<ellipse cx="48" cy="46" rx="8.5" ry="6.5" fill="#ffc9d9" stroke="'+__fsL105671.C.d+'" stroke-width="2"/><ellipse cx="44.8" cy="46" rx="1.7" ry="2.6" fill="'+__fsL105671.C.d+'"/><ellipse cx="51.2" cy="46" rx="1.7" ry="2.6" fill="'+__fsL105671.C.d+'"/><path d="M43 55 q5 3.5 10 0" class="cat-mouth-normal" stroke="'+__fsL105671.C.d+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
 else if(__fsL105671.id==="penguin")__fsL105671.noseMouth='<path d="M42 45 h12 l-6 7 z" fill="#f59a23" stroke="#c9740a" stroke-linejoin="round"/><path d="M43 54 q5 3 10 0" class="cat-mouth-normal" stroke="'+__fsL105671.C.d+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
 else __fsL105671.noseMouth='<path d="M43.5 44 h9 l-4.5 5 z" fill="'+__fsL105671.C.nose+'" stroke="'+__fsL105671.C.d+'" stroke-linejoin="round"/><path d="M48 49 q0 3.5 -5 3.5 M48 49 q0 3.5 5 3.5" class="cat-mouth-normal" stroke="'+__fsL105671.C.d+'" stroke-width="2" fill="none" stroke-linecap="round"/>'
  +(__fsL105671.id==="rabbit"?'<rect x="44.5" y="52" width="7" height="6" rx="1.5" fill="#fff" stroke="'+__fsL105671.C.d+'" stroke-width="1.4"/><path d="M48 52 v6" stroke="'+__fsL105671.C.d+'" stroke-width="1.2"/>':"");
__fsL105671.whisk=((__fsL105671.id==="cat"||__fsL105671.id==="rabbit"||__fsL105671.id==="tiger")
  ?'<path d="M20 44 l11 2 M21 51 l11 -1 M76 44 l-11 2 M75 51 l-11 -1" stroke="rgba(90,60,30,.5)" stroke-width="1.6" stroke-linecap="round"/>':"");
__fsL105671.footFill=(__fsL105671.id==="penguin"?"#f59a23":__fsL105671.limb);
return {__r:1,v:('<svg class="cat-body" viewBox="0 0 96 96" aria-hidden="true">'
  +'<ellipse cx="48" cy="90" rx="30" ry="5" fill="rgba(0,0,0,.28)"/>'+__fsL105671.tail
  +'<path d="M28 88 q-4 -26 6 -38 q6 -8 14 -8 q8 0 14 8 q10 12 6 38 q-20 5 -40 0z" fill="'+__fsL105671.body+'" stroke="'+__fsL105671.C.d+'" stroke-width="2"/>'
  +'<ellipse cx="48" cy="72" rx="12" ry="16" fill="'+__fsL105671.C.belly+'"/>'
  +'<ellipse class="cat-foot-l" cx="38" cy="89" rx="'+(__fsL105671.id==="rabbit"?10:8)+'" ry="4.5" fill="'+__fsL105671.footFill+'" stroke="'+__fsL105671.C.d+'" stroke-width="1.8"/>'
  +'<ellipse class="cat-foot-r" cx="58" cy="89" rx="'+(__fsL105671.id==="rabbit"?10:8)+'" ry="4.5" fill="'+__fsL105671.footFill+'" stroke="'+__fsL105671.C.d+'" stroke-width="1.8"/>'
  +'<ellipse class="cat-paw-l" cx="24" cy="84" rx="8" ry="'+(__fsL105671.id==="penguin"?12:6)+'" fill="'+__fsL105671.limb+'" stroke="'+__fsL105671.C.d+'" stroke-width="1.8"'+(__fsL105671.id==="penguin"?' transform="rotate(18 24 84)"':"")+'/>'
  +'<ellipse class="cat-paw-r" cx="72" cy="84" rx="8" ry="'+(__fsL105671.id==="penguin"?12:6)+'" fill="'+__fsL105671.limb+'" stroke="'+__fsL105671.C.d+'" stroke-width="1.8"'+(__fsL105671.id==="penguin"?' transform="rotate(-18 72 84)"':"")+'/>'
  +'<g class="cat-head">'+__fsL105671.ears
  +'<ellipse cx="48" cy="38" rx="23" ry="19" fill="'+__fsL105671.headFill+'" stroke="'+__fsL105671.C.d+'" stroke-width="2"/>'
  +__fsL105671.extra+__fsL105671.muzzle
  +'<g class="cat-eye-open"><g class="cat-eyes"><ellipse cx="39" cy="36" rx="5" ry="5.6" fill="#fff"/><ellipse cx="57" cy="36" rx="5" ry="5.6" fill="#fff"/><circle cx="40" cy="38" r="2.3" fill="#191b20"/><circle cx="56" cy="38" r="2.3" fill="#191b20"/><circle cx="40.8" cy="37.2" r=".8" fill="#fff"/><circle cx="56.8" cy="37.2" r=".8" fill="#fff"/></g></g>'
  +'<g class="cat-eye-closed"><path d="M34 37 q5 4 10 0 M52 37 q5 4 10 0" stroke="'+__fsL105671.C.d+'" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>'
  +__fsL105671.noseMouth+__fsL105671.whisk
  +'<g class="cat-cheeks"><ellipse cx="32.5" cy="46" rx="4.6" ry="2.8" fill="#ff9d9d" opacity=".8"/><ellipse cx="63.5" cy="46" rx="4.6" ry="2.8" fill="#ff9d9d" opacity=".8"/></g>'
  +'<g class="cat-eye-happy"><path d="M34 38.5 q5 -5.5 10 0 M52 38.5 q5 -5.5 10 0" stroke="'+__fsL105671.C.d+'" stroke-width="2.8" fill="none" stroke-linecap="round"/></g>'
  +'<g class="cat-brow-busy"><path d="M34 28.5 l9.5 3.5 M62 28.5 l-9.5 3.5" stroke="'+__fsL105671.C.d+'" stroke-width="2.6" stroke-linecap="round"/></g>'
  +'<g class="cat-brow-surprised"><path d="M33.5 27.5 q5.5 -3.5 11 0 M51.5 27.5 q5.5 -3.5 11 0" stroke="'+__fsL105671.C.d+'" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>'
  +'<path class="cat-sweat" d="M74 20 q5.5 7.5 0 11 q-5.5 -3.5 0 -11z" fill="#6fc3ff" stroke="#3d8fd1" stroke-width="1.4"/>'
  +'<g class="cat-mouth-happy"><path d="M40.5 50 q7.5 8 15 0 q-1.6 8 -7.5 8 q-5.9 0 -7.5 -8z" fill="#8a3b2e"/><path d="M44 55 q4 2.6 8 0 q-1 3.4 -4 3.4 q-3 0 -4 -3.4z" fill="#ff8fa0"/></g>'
  +'<g class="cat-mouth-talk"><ellipse cx="48" cy="53" rx="3.7" ry="4.8" fill="#8a3b2e"/><ellipse cx="48" cy="55.2" rx="2.4" ry="1.9" fill="#ff8fa0"/></g>'
  +'<g class="cat-mouth-surprised"><ellipse cx="48" cy="53.5" rx="3.3" ry="4.2" fill="#8a3b2e"/></g>'
  +'<path class="cat-mouth-busy" d="M43 53 q5 -2.4 10 0" stroke="'+__fsL105671.C.d+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
  +'</g></svg>')};
}
function assistantAnimalSvg(id){var __fsL105671={__this:this,__args:arguments};__fsL105671.id=id;var __hs=[__fsc105672,__fsc105673,__fsc105674];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105671);if(__o&&__o.__r)return __o.v}}

/* 小助手状态：auto 自动轮换（活动25秒/休息15秒），active 一直活动，rest 一直休息，off 关闭隐藏 */
function catState(){var m=(S.theme&&S.theme.catMode)||"auto";
 if(m==="off")return "off";
 if(m==="active"||m==="rest")return m;
 return (Math.floor(Date.now()/1000)%40)<25?"active":"rest"}
/* 小助手拖动：移动超过 7px 算拖动（不打开对话），没移动算轻点（打开对话）；
   松手贴最近的左/右边，上下避开顶部栏与底部按钮，位置存 S.theme.catPos 长期保存。 */
var _catDrag=null,_catSuppressClick=false;
function catFabZoom(fab){var z=parseFloat(getComputedStyle(fab).zoom);return z>0?z:1}
function catPosBounds(fab){var r=fab.getBoundingClientRect();
 var bottomReserve=18;
 var topEl=document.getElementById("top");
 var minY=topEl?Math.max(74,Math.round(topEl.getBoundingClientRect().bottom)+8):74;
 var maxY=Math.max(minY,window.innerHeight-r.height-bottomReserve);
 return{w:r.width,h:r.height,minY:minY,maxY:maxY,
  maxX:Math.max(8,window.innerWidth-r.width-8)}}
function catSetPos(fab,x,y){var z=catFabZoom(fab);
 fab.style.left=(x/z)+"px";fab.style.top=(y/z)+"px";
 /* right/bottom 必须带 !important：营业页 CSS 有 bottom:!important，
    普通 inline auto 压不过它，top+bottom 同时生效会把胶囊拉成竖长黑条 */
 fab.style.setProperty("right","auto","important");
 fab.style.setProperty("bottom","auto","important");
 fab.classList.toggle("cat-left",x+r0(fab)/2<window.innerWidth/2);
 function r0(f){return f.getBoundingClientRect().width}}
/* 小助手溜达：沿界面四边走（避开顶部栏、底部办会员/到顶到底按钮），走一段停下休息，
   休息完可能转身反方向走；尾巴爪子走动动画见 CSS。开关 S.theme.catWander，默认开；
   休息状态/低配/关动态/弹窗打开时暂停，拖动后停 8 秒再溜达。 */
var _catWander={s:null,dir:1,left:0,restUntil:0,pauseUntil:0,last:0,face:1,state:""};
function catWanderOn(){
 /* 安卓停溜达省电（老公2026-12-21 没必要效果都去掉），小助手静止可点 */
 if(isAndroidApp())return false;
 return !!(S.theme&&S.theme.catWander===true)&&catState()==="active"}
function catWanderBounds(fab){var b=catPosBounds(fab);
 return{minX:8,maxX:b.maxX,minY:b.minY,
  maxY:Math.max(b.minY,window.innerHeight-b.h-128)}}
function catWanderPoint(bd,s){
 var w=Math.max(0,bd.maxX-bd.minX);if(w<=0)return{x:bd.minX,y:bd.maxY};
 var t=((s%(2*w))+2*w)%(2*w);
 return{x:bd.minX+(t<w?t:2*w-t),y:bd.maxY}}
function catWanderSnap(fab,bd){
 var r=fab.getBoundingClientRect();
 _catWander.s=Math.min(Math.max(r.left-bd.minX,0),Math.max(0,bd.maxX-bd.minX))}
function catWanderStatus(txt){
 if(_catWander.state===txt)return;_catWander.state=txt;
 var cs=document.getElementById("catStatus");
 if(cs&&txt)cs.textContent=txt}
function __fsc105676(__fsL105675){
__fsL105675.now=(Date.now());__fsL105675.dt=(Math.min(200,__fsL105675.now-(_catWander.last||__fsL105675.now)));
_catWander.last=__fsL105675.now;
__fsL105675.mask=(document.getElementById("mask"));
__fsL105675.paused=(!catWanderOn()||document.hidden||(_catDrag&&_catDrag.moved)
  ||document.getElementById("guideCard")
  ||(__fsL105675.mask&&__fsL105675.mask.classList.contains("show"))
  ||getComputedStyle(__fsL105675.fab).display==="none");
if(__fsL105675.paused){__fsL105675.fab.classList.remove("cat-walking");return {__r:1,v:undefined};}
if(__fsL105675.now<_catWander.pauseUntil){__fsL105675.fab.classList.remove("cat-walking");
  catWanderStatus("歇一会 · 点我问问题");return {__r:1,v:undefined};}
if(__fsL105675.now<_catWander.restUntil){__fsL105675.fab.classList.remove("cat-walking");
  catWanderStatus("休息中 · 点我唤醒");return {__r:1,v:undefined};}
__fsL105675.bd=(catWanderBounds(__fsL105675.fab));
if(_catWander.s==null)catWanderSnap(__fsL105675.fab,__fsL105675.bd);
}
function __fsc105677(__fsL105675){
if(_catWander.left<=0){
  _catWander.left=260+Math.random()*440;
  if(Math.random()<0.35)_catWander.dir*=-1}
__fsL105675.step=(58*__fsL105675.dt/1000);
_catWander.s+=_catWander.dir*__fsL105675.step;
_catWander.left-=__fsL105675.step;
__fsL105675.pt=(catWanderPoint(__fsL105675.bd,_catWander.s));__fsL105675.prev=(catWanderPoint(__fsL105675.bd,_catWander.s-_catWander.dir*__fsL105675.step));
if(__fsL105675.pt.x>__fsL105675.prev.x+0.01)_catWander.face=1;
 else if(__fsL105675.pt.x<__fsL105675.prev.x-0.01)_catWander.face=-1;
__fsL105675.fab.classList.toggle("cat-face-left",_catWander.face<0);
__fsL105675.fab.classList.add("cat-walking");
catSetPos(__fsL105675.fab,__fsL105675.pt.x,__fsL105675.pt.y);
catWanderStatus("溜达中 · 点我问问题");
if(_catWander.left<=0){
  _catWander.restUntil=__fsL105675.now+2500+Math.random()*2500;
  __fsL105675.fab.classList.remove("cat-walking");
  catWanderStatus("休息中 · 点我唤醒")}
}
function catWanderTick(fab){var __fsL105675={__this:this,__args:arguments};__fsL105675.fab=fab;var __hs=[__fsc105676,__fsc105677];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105675);if(__o&&__o.__r)return __o.v}}
function initCatWander(fab){if(fab._wanderBound)return;fab._wanderBound=true;
 setInterval(function(){catWanderTick(fab)},50)}
function applyCatPos(fab){if(_catDrag&&_catDrag.moved)return;
 /* 坏位置自愈：胶囊被拉长/拉宽（旧版保存或 top+bottom 同生效）时清掉尺寸与定位重排 */
 var _r=fab.getBoundingClientRect();
 if(_r.height>150||_r.width>300){
  ["left","top","right","bottom","width","height"].forEach(function(p){fab.style.removeProperty(p)})}
 if(catWanderOn()&&_catWander.s!=null)return;
 var pos=S.theme&&S.theme.catPos;
 if(!pos||(pos.side!=="left"&&pos.side!=="right")){
  ["left","top","right","bottom","width","height"].forEach(function(p){fab.style.removeProperty(p)});
  fab.classList.remove("cat-left");return}
 var b=catPosBounds(fab);
 var x=pos.side==="left"?8:b.maxX;
 var y=Math.max(b.minY,window.innerHeight-b.h-128);
 catSetPos(fab,x,y)}
function initCatDrag(fab){if(fab._dragBound)return;fab._dragBound=true;
 fab.addEventListener("click",function(e){
  if(_catSuppressClick){_catSuppressClick=false;
   e.preventDefault();e.stopPropagation()}},true);
 fab.addEventListener("pointerdown",function(e){
  if(e.button!=null&&e.button!==0)return;
  var r=fab.getBoundingClientRect();
  _catDrag={id:e.pointerId,sx:e.clientX,sy:e.clientY,
   ox:r.left,oy:r.top,moved:false};
  try{fab.setPointerCapture(e.pointerId)}catch(err){}});
 fab.addEventListener("pointermove",function(e){
  if(!_catDrag||e.pointerId!==_catDrag.id)return;
  var dx=e.clientX-_catDrag.sx,dy=e.clientY-_catDrag.sy;
  if(!_catDrag.moved&&Math.hypot(dx,dy)<7)return;
  if(!_catDrag.moved){_catDrag.moved=true;
   fab.classList.add("cat-dragging");fab.classList.remove("cat-snap")}
  var b=catPosBounds(fab);
  var x=Math.min(b.maxX,Math.max(8,_catDrag.ox+dx));
  var y=Math.min(b.maxY,Math.max(b.minY,_catDrag.oy+dy));
  catSetPos(fab,x,y);e.preventDefault()});
 function endDrag(e){if(!_catDrag||e.pointerId!==_catDrag.id)return;
  var moved=_catDrag.moved;_catDrag=null;
  fab.classList.remove("cat-dragging");
  if(!moved)return;
  _catSuppressClick=true;
  setTimeout(function(){_catSuppressClick=false},350);
  var r=fab.getBoundingClientRect(),b=catPosBounds(fab);
  var side=r.left+r.width/2<window.innerWidth/2?"left":"right";
  var x=side==="left"?8:b.maxX;
  var y=Math.max(b.minY,window.innerHeight-b.h-128);
  fab.classList.add("cat-snap");catSetPos(fab,x,y);
  setTimeout(function(){fab.classList.remove("cat-snap")},320);
  S.theme.catPos={side:side,yr:y/Math.max(1,window.innerHeight)};
  _catWander.s=null;_catWander.pauseUntil=Date.now()+8000;
  fab.classList.remove("cat-walking");
  save();toast(assistantName()+"已贴"+(side==="left"?"左":"右")+"边，位置已保存"
   +(catWanderOn()?"，歇一会再溜达":""))}
 fab.addEventListener("pointerup",endDrag);
 fab.addEventListener("pointercancel",endDrag);
 /* 窗外松手也要收尾贴边，否则 top 停在拖动处与 bottom 同生效拉长 */
 window.addEventListener("pointerup",endDrag);
 window.addEventListener("pointercancel",endDrag);
 window.addEventListener("resize",function(){applyCatPos(fab)})}
function __fsc105679(__fsL105678){
__fsL105678.fab=($("#aiFab"));
if(!__fsL105678.fab)return {__r:1,v:undefined};
__fsL105678.aid=(assistantAnimalId());
if(__fsL105678.fab.dataset.animal!==__fsL105678.aid){__fsL105678.oldSvg=(__fsL105678.fab.querySelector("svg.cat-body"));
  if(__fsL105678.oldSvg){if(!window._assistCatSvg)window._assistCatSvg=__fsL105678.oldSvg.outerHTML;
   __fsL105678.oldSvg.outerHTML=__fsL105678.aid==="cat"?window._assistCatSvg:assistantAnimalSvg(__fsL105678.aid)}
  __fsL105678.fab.dataset.animal=__fsL105678.aid}
initCatDrag(__fsL105678.fab);
initCatWander(__fsL105678.fab);
applyCatPos(__fsL105678.fab);
__fsL105678.st=(catState());
__fsL105678.fab.classList.toggle("cat-rest",__fsL105678.st==="rest");
__fsL105678.fab.classList.toggle("cat-active",__fsL105678.st==="active");
document.body.classList.toggle("cat-off",__fsL105678.st==="off");
__fsL105678.cn=($("#catName"));
if(__fsL105678.cn){__fsL105678.cn.textContent=assistantName();__fsL105678.cn.style.color=assistantNameColor();__fsL105678.cn.style.fontSize=assistantNameSize()+"px"}
__fsL105678.fab.setAttribute("aria-label",assistantName());
__fsL105678.co=($("#catOutfit"));
if(__fsL105678.co){__fsL105678.co.textContent=animalOutfitEmoji();__fsL105678.co.className="cat-outfit of-"+animalOutfitId()}
__fsL105678.now=(Date.now());__fsL105678.expr=("");
}
function __fsc105680(__fsL105678){
if(__fsL105678.st!=="rest"){
  if(window._catTalkUntil>__fsL105678.now)__fsL105678.expr="talk";
  else if(window._catSurpriseUntil>__fsL105678.now)__fsL105678.expr="surprised";
  else if(window._catHappyUntil>__fsL105678.now)__fsL105678.expr="happy";
  else{__fsL105678.busyN=(0);try{__fsL105678.busyN=S.tables.filter(function(t){
     return t.status==="busy"||t.status==="prebill"}).length}catch(e){}
   if(__fsL105678.busyN>=4||(S.tables.length&&__fsL105678.busyN/S.tables.length>=0.6))__fsL105678.expr="busy";
   else if(Math.floor(__fsL105678.now/6000)%4===0)__fsL105678.expr="happy"}}
["happy","busy","talk","surprised"].forEach(function(x){
  __fsL105678.fab.classList.toggle("expr-"+x,__fsL105678.expr===x)});
__fsL105678.cs=($("#catStatus"));
if(__fsL105678.cs)__fsL105678.cs.textContent=__fsL105678.st==="rest"?"休息中 · 点我唤醒"
  :__fsL105678.expr==="talk"?"说话中 · 点我问问题"
  :__fsL105678.expr==="busy"?"忙碌中 · 点我帮忙"
  :__fsL105678.expr==="surprised"?"吓一跳 · 点我看看"
  :__fsL105678.expr==="happy"?"开心 · 点我问问题"
  :"轻点问问题 · 可拖动";
_catWander.state="";
__fsL105678.bb=($("#catBubble"));
if(__fsL105678.bb){__fsL105678.bb.textContent=__fsL105678.st==="rest"?"休息中":"";
  __fsL105678.bb.style.display=__fsL105678.bb.textContent?"":"none"}
}
function applyCat(){var __fsL105678={__this:this,__args:arguments};var __hs=[__fsc105679,__fsc105680];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105678);if(__o&&__o.__r)return __o.v}}
/* 壁纸库20张10类：CSS渐变纹理生成，张张构图色调不同，不引外网图 */
var EDGE_WALLPAPERS=[["edge01","黑金·金线暗纹","repeating-linear-gradient(45deg,rgba(201,168,106,.28) 0 2px,transparent 2px 26px),repeating-linear-gradient(-45deg,rgba(201,168,106,.14) 0 1px,transparent 1px 26px),linear-gradient(150deg,#26221a,#141519 60%,#1d1a13)"],["edge02","黑金·鎏金波浪","repeating-radial-gradient(420px 120px at 50% 118%,rgba(255,205,110,.55) 0 8px,transparent 8px 42px),radial-gradient(520px 220px at 88% -12%,rgba(255,220,150,.75),transparent 60%),linear-gradient(160deg,#4a3a20,#171512 58%,#2a2012)"],["edge03","米色·宣纸纹","repeating-linear-gradient(0deg,rgba(169,124,63,.07) 0 1px,transparent 1px 5px),repeating-linear-gradient(90deg,rgba(169,124,63,.05) 0 1px,transparent 1px 7px),radial-gradient(700px 420px at 50% 0,rgba(255,252,240,.9),transparent 70%),linear-gradient(160deg,#f8f1de,#efe3c8)"],["edge04","米色·亚麻格纹","repeating-linear-gradient(0deg,rgba(140,110,70,.20) 0 10px,transparent 10px 20px),repeating-linear-gradient(90deg,rgba(140,110,70,.16) 0 10px,transparent 10px 20px),linear-gradient(150deg,#f3ead6,#e7d9bc)"],["edge05","山水·青绿远山","linear-gradient(168deg,transparent 46%,rgba(38,110,96,.55) 47% 62%,transparent 63%),linear-gradient(192deg,transparent 54%,rgba(24,84,78,.75) 55% 74%,transparent 75%),linear-gradient(180deg,#dff3ec 0%,#a8d8c8 52%,#5f9c8a 100%)"],["edge06","山水·水墨云雾","linear-gradient(168deg,transparent 52%,rgba(52,58,66,.55) 53% 70%,transparent 71%),linear-gradient(196deg,transparent 62%,rgba(38,44,52,.70) 63% 84%,transparent 85%),radial-gradient(460px 150px at 24% 26%,rgba(70,76,86,.40),transparent 68%),linear-gradient(170deg,#f6f6f2,#dde0da 58%,#bcc2bb)"],["edge07","几何·金色菱格","repeating-linear-gradient(45deg,rgba(169,124,63,.35) 0 2px,transparent 2px 34px),repeating-linear-gradient(-45deg,rgba(169,124,63,.35) 0 2px,transparent 2px 34px),linear-gradient(150deg,#fbf6ea,#f0e2c4)"],["edge08","几何·深灰人字纹","repeating-linear-gradient(45deg,#3c4048 0 18px,#2c2f36 18px 36px),repeating-linear-gradient(-45deg,rgba(255,255,255,.10) 0 18px,transparent 18px 36px)"],["edge09","木纹·胡桃木","repeating-linear-gradient(92deg,rgba(46,26,14,.55) 0 3px,transparent 3px 15px),repeating-linear-gradient(88deg,rgba(255,214,170,.16) 0 2px,transparent 2px 23px),linear-gradient(90deg,#6b4226,#8a5a34 45%,#5d3a20 80%,#7a4e2c)"],["edge10","木纹·浅橡木","repeating-linear-gradient(91deg,rgba(150,105,58,.35) 0 2px,transparent 2px 19px),repeating-linear-gradient(89deg,rgba(255,246,224,.5) 0 3px,transparent 3px 31px),linear-gradient(90deg,#dec39a,#ecd9b4 50%,#d8ba8c)"],["edge11","石纹·白大理石","linear-gradient(115deg,transparent 30%,rgba(120,128,140,.50) 31%,transparent 33%),linear-gradient(72deg,transparent 52%,rgba(150,140,120,.45) 53%,transparent 55%),linear-gradient(160deg,transparent 68%,rgba(120,128,140,.40) 69%,transparent 71%),linear-gradient(40deg,transparent 82%,rgba(160,150,130,.38) 83%,transparent 85%),linear-gradient(150deg,#fdfcf9,#eceae4 60%,#f7f5ef)"],["edge12","石纹·青石板","repeating-linear-gradient(0deg,rgba(0,0,0,.50) 0 3px,transparent 3px 46px),repeating-linear-gradient(90deg,rgba(0,0,0,.50) 0 3px,transparent 3px 68px),radial-gradient(420px 260px at 30% 20%,rgba(170,195,205,.35),transparent 65%),linear-gradient(155deg,#55646e,#333d44 60%,#46545e)"],["edge13","星空·银河深空","radial-gradient(2px 2px at 12% 22%,#fff,transparent),radial-gradient(2px 2px at 34% 68%,#ffe9b8,transparent),radial-gradient(1.5px 1.5px at 58% 18%,#fff,transparent),radial-gradient(2.5px 2.5px at 78% 44%,#cfe4ff,transparent),radial-gradient(1.5px 1.5px at 90% 76%,#fff,transparent),radial-gradient(700px 260px at 50% 108%,rgba(120,90,220,.55),transparent 65%),linear-gradient(170deg,#0b1026,#1b2350 58%,#0d1433)"],["edge14","星空·紫夜极光","linear-gradient(105deg,transparent 18%,rgba(64,255,190,.45) 36%,rgba(90,160,255,.35) 52%,rgba(200,110,255,.42) 70%,transparent 86%),radial-gradient(2px 2px at 20% 16%,#fff,transparent),radial-gradient(2px 2px at 72% 24%,#fff,transparent),linear-gradient(180deg,#160f33,#2a1650 60%,#120c28)"],["edge15","绿植·竹影清风","repeating-linear-gradient(90deg,rgba(34,110,62,.50) 0 9px,transparent 9px 64px),radial-gradient(300px 140px at 84% 12%,rgba(120,200,130,.55),transparent 68%),radial-gradient(260px 120px at 10% 88%,rgba(90,170,100,.45),transparent 68%),linear-gradient(165deg,#eef7e6,#cfe8c4 60%,#a9d19a)"],["edge16","绿植·抹茶田园","radial-gradient(90px 90px at 82% 20%,rgba(255,244,190,.95),transparent 70%),radial-gradient(680px 260px at 50% 122%,rgba(70,135,58,.85),transparent 66%),radial-gradient(480px 200px at -6% 108%,rgba(120,180,88,.75),transparent 64%),linear-gradient(180deg,#f8fcec,#e2f2c9 52%,#b7da9c)"],["edge17","日落·暖橙晚霞","radial-gradient(190px 190px at 50% 66%,rgba(255,236,180,.95),rgba(255,170,80,.55) 55%,transparent 72%),linear-gradient(180deg,#7a4a8c 0%,#d96a6a 42%,#f59a52 72%,#f7c873 100%)"],["edge18","日落·红枫秋意","radial-gradient(26px 18px at 14% 24%,rgba(196,52,38,.75),transparent 70%),radial-gradient(32px 22px at 82% 18%,rgba(220,90,40,.70),transparent 70%),radial-gradient(24px 16px at 64% 78%,rgba(180,40,34,.65),transparent 70%),radial-gradient(28px 20px at 28% 84%,rgba(232,130,52,.65),transparent 70%),linear-gradient(160deg,#fbeed9,#f3d3a4 58%,#e8b57e)"],["edge19","夜幕·深蓝灯火","radial-gradient(3px 4px at 16% 72%,rgba(255,214,140,.95),transparent),radial-gradient(3px 4px at 38% 60%,rgba(255,214,140,.9),transparent),radial-gradient(3px 4px at 61% 78%,rgba(255,200,120,.95),transparent),radial-gradient(3px 4px at 84% 64%,rgba(255,214,140,.9),transparent),linear-gradient(180deg,#0e2a52 0%,#173f74 55%,#0a1e3e 100%)"],["edge20","海洋·碧海蓝天","repeating-radial-gradient(620px 150px at 50% 118%,rgba(255,255,255,.28) 0 6px,transparent 6px 44px),linear-gradient(180deg,#bfeaf5 0%,#5fc3d8 46%,#1d7fa8 78%,#14607f 100%)"]];
function edgeWallpaperCss(id){var w=EDGE_WALLPAPERS.filter(function(x){return x[0]===id})[0];return w?w[2]:""}
var BG_SUITES={
 dscj:{name:"点食成金",desc:"米色黑金 · 本系统原版",primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,shape:"round",glassStyle:"frost",glassBlur:18,glassAlpha:94,iconShape:"round"}};
function applyBgSuite(id){
 var c=BG_SUITES[id];if(!c)return;
 var scope=S.theme.suiteScope||"all";
 if(scope==="home")S.theme.suiteHome=id;
 else if(scope==="module")S.theme.suiteModule=id;
 else{S.theme.suiteHome=id;S.theme.suiteModule=id}
 S.theme.suite=id;S.theme.bgImage="";S.theme.wallpaper="";S.theme.bgTexture="none";S.theme.userColor20261219=1;
 ["primary","accent","side","bg","border","text","muted","radius","shape",
  "glassStyle","glassBlur","glassAlpha","iconShape"].forEach(function(k){
   S.theme[k]=c[k]});
 applyTheme();save();render();
 toast(c.name+"已应用"+(scope==="home"?"（只主界面）":scope==="module"?"（只模块内）":"（全部界面）"))}
function __fsc105682(__fsL105681){
__fsL105681._rgb=function _rgb(h){h=String(h||"#000000").replace("#","");if(h.length===3)h=h.split("").map(function(c){return c+c}).join("");
  var n=parseInt(h.slice(0,6),16);if(isNaN(n))n=0;return[n>>16&255,n>>8&255,n&255]};
__fsL105681._lum=function _lum(c){function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}
  return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2])};
__fsL105681._hex=function _hex(c){return "#"+c.map(function(v){return Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")}).join("")};
__fsL105681._mix=function _mix(c,t,k){return c.map(function(v,i){return v+(t[i]-v)*k})};
__fsL105681._adj=function _adj(hex,dark){var c=__fsL105681._rgb(hex);for(__fsL105681.i=(0);__fsL105681.i<28;__fsL105681.i++){var L=__fsL105681._lum(c);
   if(dark?L>=0.24:L<=0.13)break;c=__fsL105681._mix(c,dark?[255,255,255]:[0,0,0],0.12)}return __fsL105681._hex(c)};
}
function __fsc105683(__fsL105681){
window._lowDevice=/Windows NT 6\.[01]/.test(navigator.userAgent)
   ||(function(){var m=navigator.userAgent.match(/Chrome\/(\d+)/);
     return m&&parseInt(m[1],10)<110})()
   ||!(window.CSS&&CSS.supports&&CSS.supports("color","color-mix(in srgb, red, blue)"))
   ||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)
   ||(navigator.deviceMemory&&navigator.deviceMemory<=4)
   ||(navigator.connection&&navigator.connection.saveData)
   ||window.matchMedia("(prefers-reduced-motion: reduce)").matches
}
function __fsc105685(__fsL105681){
__fsL105681.th=(S.theme);__fsL105681.r=(document.documentElement.style);
ensureCustomText();
if(window._lowDevice==null){var __fso105684=__fsc105683(__fsL105681);if(__fso105684&&(__fso105684.__r||__fso105684.__b||__fso105684.__c))return __fso105684;}
if(window._isWin7==null)window._isWin7=/Windows NT 6\.1/.test(navigator.userAgent);
__fsL105681.fxNone=(__fsL105681.th.perfMode==="none"||window._isWin7||isAndroidApp());
__fsL105681.perfFast=(__fsL105681.fxNone||__fsL105681.th.perfMode==="fast"
  ||(__fsL105681.th.perfMode!=="full"&&(window._lowDevice||window._fpsLow)));
document.body.classList.toggle("win7",!!window._isWin7);
}
function __fsc105686(__fsL105681){
if(__fsL105681.th.suite==="win11"||__fsL105681.th.suite==="macwall"||__fsL105681.th.suiteHome==="win11"||__fsL105681.th.suiteHome==="macwall"||__fsL105681.th.suiteModule==="win11"||__fsL105681.th.suiteModule==="macwall"){
  __fsL105681._dc=(BG_SUITES.dscj);__fsL105681.th.suite="dscj";__fsL105681.th.suiteHome="dscj";__fsL105681.th.suiteModule="dscj";
  ["primary","accent","side","bg","border","text","muted","radius","shape","glassStyle","glassBlur","glassAlpha","iconShape"].forEach(function(k){__fsL105681.th[k]=__fsL105681._dc[k]})}
__fsL105681._suiteId=((typeof view!=="undefined"&&(view==="home"||view==="login"))
  ?(__fsL105681.th.suiteHome||__fsL105681.th.suite):(__fsL105681.th.suiteModule||__fsL105681.th.suite));
}
function __fsc105687(__fsL105681){
if(__fsL105681._suiteId&&!__fsL105681.th.bgImage&&String(__fsL105681.th.bg||"").toLowerCase()==="#f5efe6")
  document.body.setAttribute("data-suite",__fsL105681._suiteId);
 else document.body.removeAttribute("data-suite");
document.body.classList.toggle("lowperf",!!__fsL105681.perfFast);
document.body.classList.toggle("perf-fast",!!__fsL105681.perfFast);
__fsL105681._dark=(__fsL105681._lum(__fsL105681._rgb(__fsL105681.th.bg))<0.12);
__fsL105681._primary=(__fsL105681._adj(__fsL105681.th.primary||"#a97c3f",__fsL105681._dark));__fsL105681._accent=(__fsL105681._adj(__fsL105681.th.accent||"#b98a45",__fsL105681._dark));
__fsL105681._side=(__fsL105681._dark?__fsL105681._hex(__fsL105681._mix(__fsL105681._rgb(__fsL105681.th.side||"#141519"),[0,0,0],0.3)):"#141519");
__fsL105681.r.setProperty("--primary",__fsL105681._primary);
__fsL105681.r.setProperty("--side",__fsL105681._side);
__fsL105681.r.setProperty("--accent",__fsL105681._accent);
if(__fsL105681._dark){
  __fsL105681.r.setProperty("--bg",__fsL105681.th.bg);
  __fsL105681.r.setProperty("--surface",__fsL105681._hex(__fsL105681._mix(__fsL105681._rgb(__fsL105681._side),[255,255,255],0.07)));
  __fsL105681.r.setProperty("--surface2",__fsL105681._hex(__fsL105681._mix(__fsL105681._rgb(__fsL105681._side),[255,255,255],0.13)));
  __fsL105681.r.setProperty("--text","#ffffff");__fsL105681.r.setProperty("--muted","#ddd6c4");
  __fsL105681.r.setProperty("--ink","#f5f1e6");__fsL105681.r.setProperty("--on-primary","#141519");
  __fsL105681.r.setProperty("--border","rgba(201,168,106,.45)");__fsL105681.r.setProperty("--line","rgba(201,168,106,.45)");
 }else{
  __fsL105681.r.setProperty("--bg",__fsL105681.th.bg);__fsL105681.r.setProperty("--surface","#ffffff");
  __fsL105681.r.setProperty("--surface2","#f4f4f4");
  __fsL105681.r.setProperty("--text","#141519");__fsL105681.r.setProperty("--muted","#454a52");
  __fsL105681.r.setProperty("--ink","#141519");__fsL105681.r.setProperty("--on-primary","#ffffff");
  __fsL105681.r.setProperty("--border","#d4d4d4");__fsL105681.r.setProperty("--line","#dcdcdc");
 }
__fsL105681.r.setProperty("--border-w",(__fsL105681.th.borderWidth==null?1:__fsL105681.th.borderWidth)+"px");
__fsL105681.r.setProperty("--btn-pad-y",(__fsL105681.th.btnPad==null?9:__fsL105681.th.btnPad)+"px");
if(!__fsL105681.th._fontSongti20261221){__fsL105681.th._fontSongti20261221=1;__fsL105681.th.uiFont="songti"}
__fsL105681.r.setProperty("--ui-font",UI_FONTS[__fsL105681.th.uiFont]||UI_FONTS.songti);
__fsL105681.r.setProperty("--radius",__fsL105681.th.radius+"px");
}
function __fsc105688(__fsL105681){
if(!__fsL105681.th._fontBump){__fsL105681.th._fontBump=1;if(!__fsL105681.th.fontsize||__fsL105681.th.fontsize===15)__fsL105681.th.fontsize=16.5;if(!__fsL105681.th.dishFont||__fsL105681.th.dishFont===17)__fsL105681.th.dishFont=19;if(!__fsL105681.th.tblFont)__fsL105681.th.tblFont=112}
__fsL105681.r.setProperty("--fontsize",(__fsL105681.th.fontsize||16.5)+"px");
__fsL105681.r.setProperty("--tbl-font",String(Math.min(160,Math.max(80,parseInt(__fsL105681.th.tblFont,10)||112))/100));
__fsL105681.r.setProperty("--font-scale",String((__fsL105681.th.fontsize||16.5)/15));
__fsL105681.r.setProperty("--dish-font",(__fsL105681.th.dishFont||19)+"px");
__fsL105681.r.setProperty("--dish-pad",Math.min(32,Math.max(6,parseInt(__fsL105681.th.dishPad,10)||16))+"px");
__fsL105681._fsv=(document.getElementById("fontSizeVal"));
}
function __fsc105689(__fsL105681){
if(__fsL105681._fsv)__fsL105681._fsv.textContent=String(__fsL105681.th.dishFont||17);
if(!__fsL105681.th._fontBold20261221){__fsL105681.th._fontBold20261221=1;if(!__fsL105681.th.fontWeight||__fsL105681.th.fontWeight<600)__fsL105681.th.fontWeight=600}
__fsL105681.r.setProperty("--font-weight",String(__fsL105681.th.fontWeight||600));
__fsL105681.r.setProperty("--font-style",__fsL105681.th.fontStyle||"normal");
__fsL105681.r.setProperty("--letter-spacing",String(__fsL105681.th.letterSpacing==null?0.01:__fsL105681.th.letterSpacing)+"em");
__fsL105681.dynOn=(!__fsL105681.fxNone&&__fsL105681.th.dynFx!==false&&!__fsL105681.perfFast);
document.body.classList.toggle("dyn-off",!__fsL105681.dynOn);
__fsL105681.neonC=(tableNeonColors());
__fsL105681.r.setProperty("--neon-busy",__fsL105681.neonC.busy);
__fsL105681.r.setProperty("--neon-prebill",__fsL105681.neonC.prebill);
__fsL105681.r.setProperty("--neon-reserved",__fsL105681.neonC.reserved);
__fsL105681.r.setProperty("--neon-paid",__fsL105681.neonC.paid);
__fsL105681.r.setProperty("--neon-free",__fsL105681.neonC.free);
document.body.classList.toggle("tbl-neon-on",!__fsL105681.fxNone&&__fsL105681.th.tableNeon!==false);
__fsL105681.dishHover=(dishHoverCfg());
document.body.classList.toggle("dish-hover-off",!__fsL105681.dishHover.on);
__fsL105681.r.setProperty("--dish-hover-gradient",dishHoverGradient(__fsL105681.dishHover));
__fsL105681.tblBg=(tableBgCfg());
["free","busy","prebill","reserved","paid"].forEach(function(k){
  document.body.setAttribute("data-tblbg-"+k,__fsL105681.tblBg[k].mode);
  __fsL105681.r.setProperty("--tblbg-"+k,__fsL105681.tblBg[k].color);
  var hx=__fsL105681.tblBg[k].color;
  var lum2=(0.299*parseInt(hx.slice(1,3),16)+0.587*parseInt(hx.slice(3,5),16)
   +0.114*parseInt(hx.slice(5,7),16))/255;
  __fsL105681.r.setProperty("--tblbg-"+k+"-text",lum2>0.58?"#191b20":"#ffffff")});
__fsL105681.tblBorder=(tableBorderCfg());
["free","busy","prebill","reserved","paid"].forEach(function(k){
  document.body.setAttribute("data-tblborder-"+k,__fsL105681.tblBorder[k])});
__fsL105681.rtbl=(reserveTableCfg());
["free","busy","prebill","reserved","paid"].forEach(function(k){
  document.body.setAttribute("data-rtblbg-"+k,__fsL105681.rtbl.bg[k].mode);
  document.body.setAttribute("data-rtblborder-"+k,__fsL105681.rtbl.border[k]);
  __fsL105681.r.setProperty("--rtblbg-"+k,__fsL105681.rtbl.bg[k].color);
  __fsL105681.r.setProperty("--rtbl-neon-"+k,__fsL105681.rtbl.neon[k]);
  var hx2=__fsL105681.rtbl.bg[k].color;
  var lum3=(0.299*parseInt(hx2.slice(1,3),16)+0.587*parseInt(hx2.slice(3,5),16)
   +0.114*parseInt(hx2.slice(5,7),16))/255;
  __fsL105681.r.setProperty("--rtblbg-"+k+"-text",lum3>0.58?"#191b20":"#ffffff")});
__fsL105681.r.setProperty("--rtbl-font",__fsL105681.rtbl.fontSize+"px");
if(__fsL105681.rtbl.textAuto)__fsL105681.r.removeProperty("--rtbl-text");
 else __fsL105681.r.setProperty("--rtbl-text",__fsL105681.rtbl.textColor);
document.body.classList.toggle("rtbl-neon-on",!__fsL105681.fxNone&&__fsL105681.rtbl.neonOn!==false);
}
function __fsc105690(__fsL105681){
["stroke","shadow","glow","bounce"].forEach(function(fx){
  document.body.classList.toggle("fx-text-"+fx,!__fsL105681.fxNone&&__fsL105681.th.dynFx!==false&&__fsL105681.th.fontEffect===fx);
  document.body.classList.toggle("fx-emo-"+fx,!__fsL105681.fxNone&&__fsL105681.th.dynFx!==false&&__fsL105681.th.emojiEffect===fx)});
__fsL105681.glowFx=(!__fsL105681.fxNone&&__fsL105681.th.dynFx!==false?glowStyleById(__fsL105681.th.glowStyle):null);
if(__fsL105681.glowFx){document.body.setAttribute("data-glow",__fsL105681.glowFx[0]);
  document.body.setAttribute("data-glow-mode",__fsL105681.glowFx[2]);
  __fsL105681.r.setProperty("--glow-a",__fsL105681.glowFx[3]);__fsL105681.r.setProperty("--glow-b",__fsL105681.glowFx[4])}
 else{document.body.removeAttribute("data-glow");
  document.body.removeAttribute("data-glow-mode")}
document.body.classList.toggle("fx-shine",
  !__fsL105681.fxNone&&__fsL105681.th.dynFx!==false&&__fsL105681.th.shineFx!==false&&!__fsL105681.glowFx&&__fsL105681.th.glowStyle!=="off");
__fsL105681.islC=(islandColors());
document.body.setAttribute("data-island",__fsL105681.th.islandMode||"classic");
__fsL105681.r.setProperty("--isl-bg1",__fsL105681.islC.bg1);
__fsL105681.r.setProperty("--isl-bg2",__fsL105681.islC.bg2);
__fsL105681.r.setProperty("--isl-text",__fsL105681.islC.text);
__fsL105681.r.setProperty("--isl-dot",__fsL105681.islC.dot);
__fsL105681.r.setProperty("--isl-glow",__fsL105681.islC.glow);
__fsL105681.r.setProperty("--isl-border",__fsL105681.islC.border);
}
function __fsc105691(__fsL105681){
document.body.classList.toggle("tbl-island-on",!__fsL105681.fxNone&&__fsL105681.th.dynFx!==false&&__fsL105681.th.tableScroll===true);
applyCat();
__fsL105681.shapes=({square:[7,9],round:[14,__fsL105681.th.radius||20],capsule:[999,28]});
__fsL105681.sh=(__fsL105681.shapes[__fsL105681.th.shape]||__fsL105681.shapes.round);
__fsL105681.r.setProperty("--btn-radius",__fsL105681.sh[0]+"px");
__fsL105681.r.setProperty("--card-radius",__fsL105681.sh[1]+"px");
document.documentElement.setAttribute("data-mode",__fsL105681._dark?"dark":"light");
__fsL105681.r.setProperty("--gold-soft","color-mix(in srgb,"+__fsL105681._primary+" 12%,transparent)");
__fsL105681.gs=(__fsL105681.th.glassStyle||"frost");
document.body.classList.toggle("glass-on",!__fsL105681.perfFast&&(__fsL105681.gs==="frost"||__fsL105681.gs==="clear"));
document.body.classList.toggle("glass-clear",__fsL105681.gs==="clear");
document.body.classList.toggle("glass-no-btn",__fsL105681.th.glassBtn===false);
document.body.classList.toggle("glass-no-icon",__fsL105681.th.glassIcon===false);
__fsL105681.gBlur=(__fsL105681.th.glassBlur==null?18:__fsL105681.th.glassBlur);
if(__fsL105681.gs==="clear")__fsL105681.gBlur=Math.min(__fsL105681.gBlur,6);
__fsL105681.r.setProperty("--glass-blur",__fsL105681.gBlur+"px");
__fsL105681.gA=(Math.max(94,__fsL105681.th.glassAlpha==null?94:__fsL105681.th.glassAlpha));
__fsL105681.r.setProperty("--glass-a",__fsL105681.gA+"%");
__fsL105681.r.setProperty("--glass-dark-a","97%");
__fsL105681.r.setProperty("--icon-scale",String((__fsL105681.th.iconScale==null?100:__fsL105681.th.iconScale)/100));
__fsL105681.r.setProperty("--icon-radius",{square:"18%",round:"33%",circle:"50%",capsule:"999px"}[__fsL105681.th.iconShape||"round"]||"33%");
__fsL105681.bgTex=(__fsL105681.th.bgTexture||"none");
}
function __fsc105692(__fsL105681){
if(__fsL105681.bgTex&&__fsL105681.bgTex!=="none")document.body.setAttribute("data-bgtex",__fsL105681.bgTex);
 else document.body.removeAttribute("data-bgtex");
__fsL105681.bgEl=(document.getElementById("bgLayer"));
}
function __fsc105693(__fsL105681){
if(__fsL105681.bgEl){__fsL105681.img=(isAndroidApp()?"":safeQr(__fsL105681.th.bgImage));__fsL105681.wpCss=(__fsL105681.img||isAndroidApp()?"":edgeWallpaperCss(__fsL105681.th.wallpaper));
  if(__fsL105681.img||__fsL105681.wpCss){__fsL105681._bgKey=(__fsL105681.img||__fsL105681.wpCss);
   if(__fsL105681.bgEl.dataset.bgKey!==__fsL105681._bgKey){__fsL105681.bgEl.dataset.bgKey=__fsL105681._bgKey;
    if(__fsL105681.img){__fsL105681.bgEl.style.background="";__fsL105681.bgEl.style.backgroundImage='url("'+__fsL105681.img+'")';__fsL105681.bgEl.style.backgroundSize="cover"}
    else{__fsL105681.bgEl.style.background=__fsL105681.wpCss;__fsL105681.bgEl.style.backgroundSize="cover"}}
   __fsL105681.bgEl.style.opacity=Math.min(1,__fsL105681.th.bgOpacity==null?0.35:__fsL105681.th.bgOpacity);
   __fsL105681.bgEl.style.filter="blur("+(__fsL105681.th.bgBlur||0)+"px)"}
  else{if(__fsL105681.bgEl.dataset.bgKey){__fsL105681.bgEl.dataset.bgKey="";__fsL105681.bgEl.style.background="";__fsL105681.bgEl.style.backgroundImage=""}
   __fsL105681.bgEl.style.backgroundSize="";
   __fsL105681.bgEl.style.opacity=(__fsL105681.bgTex&&__fsL105681.bgTex!=="none")||document.body.getAttribute("data-suite")?1:0;
   __fsL105681.bgEl.style.filter=""}}
}
function applyTheme(){var __fsL105681={__this:this,__args:arguments};var __hs=[__fsc105682,__fsc105685,__fsc105686,__fsc105687,__fsc105688,__fsc105689,__fsc105690,__fsc105691,__fsc105692,__fsc105693];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105681);if(__o&&__o.__r)return __o.v}}
var LANGS=[["zh","简体中文"],["tw","繁體中文"],["en","英文"],["ja","日文"],["ko","韩文"]];
var LANG_LABELS={zh:["简体中文","繁體中文","英文","日文","韩文"],tw:["簡體中文","繁體中文","英文","日文","韓文"],en:["Simplified Chinese","Traditional Chinese","English","Japanese","Korean"],ja:["簡体字中国語","繁体字中国語","英語","日本語","韓国語"],ko:["중국어 간체","중국어 번체","영어","일본어","한국어"]};
function langLabel(code){var i=["zh","tw","en","ja","ko"].indexOf(code);var set=LANG_LABELS[S.uiLang||"zh"]||LANG_LABELS.zh;return set[i<0?0:i]}
var langMenuOpen=false;
function renderLangBar(){
 var el=document.getElementById("langBar");if(!el)return;
 var cur=LANGS.filter(function(l){return l[0]===(S.uiLang||"zh")})[0]||LANGS[0];
 el.innerHTML='<button class="lang-btn on" data-act="lang-toggle" aria-haspopup="true" '
  +'aria-expanded="'+(langMenuOpen?"true":"false")+'" aria-label="语言">🌐 '
  +langLabel(cur[0])+' '+(langMenuOpen?"▴":"▾")+'</button>'
  +(langMenuOpen
   ?'<div class="lang-menu" role="menu">'+LANGS.map(function(l){
      return '<button class="lang-btn'+((S.uiLang||"zh")===l[0]?" on":"")
       +'" data-act="ui-lang" data-v="'+l[0]+'" role="menuitemradio" aria-checked="'
       +(((S.uiLang||"zh")===l[0])?"true":"false")+'">'
       +(((S.uiLang||"zh")===l[0])?"✓ ":"")+langLabel(l[0])+'</button>'}).join("")+"</div>"
   :"")}
var _sgSnap=null,_sgSnapView="";
function sgSnapForm(){if(view!=="store"&&view!=="group")return null;
 var root=document.getElementById("view");if(!root)return null;var m={};
 root.querySelectorAll("input[id],select[id],textarea[id]").forEach(function(el){
  if(el.type==="file"||el.type==="password")return;
  var dirty=(el.type==="checkbox"||el.type==="radio")?el.checked!==el.defaultChecked:el.value!==el.defaultValue;
  if(dirty)m[el.id]=(el.type==="checkbox"||el.type==="radio")?el.checked:el.value});
 root.querySelectorAll(".mk-row,.tp-row").forEach(function(row,ri){
  row.querySelectorAll("input,select,textarea").forEach(function(el,ei){
   if(el.id)return;
   var dirty=(el.type==="checkbox"||el.type==="radio")?el.checked!==el.defaultChecked:el.value!==el.defaultValue;
   if(dirty)m["row:"+ri+":"+ei+":"+(el.className||"")]=(el.type==="checkbox"||el.type==="radio")?el.checked:el.value})});
 return m}
function sgRestoreForm(m){if(!m)return;
 Object.keys(m).forEach(function(k){var el=null;
  if(k.indexOf("row:")===0){var parts=k.split(":");
   var rows=document.querySelectorAll("#view .mk-row,#view .tp-row");
   var row=rows[+parts[1]];if(row)el=row.querySelectorAll("input,select,textarea")[+parts[2]]}
  else el=document.getElementById(k);
  if(!el)return;
  if(el.type==="checkbox"||el.type==="radio")el.checked=!!m[k];else el.value=m[k]})}

/* ---------- 苹果桌面式长按抖动：顶部菜单 / 主界面模块 / 菜品卡 / 桌台卡 ----------
   长按进入抖动编辑；按住拖动换位置；拖右下角改大小；松手保存；点外面或「完成」退出。 */
var _jig={mode:"",drag:null,resize:null,lp:null,suppress:0};
function jigItems(mode){
 if(mode==="top")return $$("#top > *");
 if(mode==="tile")return $$(".module-grid .module-card");
 if(mode==="dish")return $$(".dishes .dish");
 if(mode==="table")return $$(".grid-tables .table-card");
 return []}
function jigKey(mode,el){
 if(mode==="top"){
  if(el.id)return el.id;
  if(el.classList.contains("sp"))return "sp";
  if(el.classList.contains("gsearch"))return "gsearch";
  return (el.getAttribute("data-act")||"item")+":"+(el.getAttribute("data-v")||"")}
 if(mode==="tile")return el.getAttribute("data-tile")||el.getAttribute("data-v")||"";
 return el.getAttribute("data-id")||""}
function cardZoomStyle(mode,id){
 var z=S&&S.cardSizes&&S.cardSizes[mode]&&S.cardSizes[mode][id];
 return z&&z!==1?' style="zoom:'+z+'"':""}
function topLayoutCfg(){
 if(!S.topLayout)S.topLayout={order:[],sizes:{}};
 if(!Array.isArray(S.topLayout.order))S.topLayout.order=[];
 if(!S.topLayout.sizes)S.topLayout.sizes={};
 return S.topLayout}
function applyTopLayout(){
 var top=document.getElementById("top");if(!top||typeof S==="undefined"||!S)return;
 var kids=$$("#top > *");
 if(!window._topDefOrder)window._topDefOrder=kids.map(function(el){return jigKey("top",el)});
 var cfg=topLayoutCfg();
 var order=(cfg.order&&cfg.order.length)?cfg.order:window._topDefOrder;
 var byKey={};kids.forEach(function(el){byKey[jigKey("top",el)]=el});
 order.forEach(function(k){if(byKey[k]){top.appendChild(byKey[k]);delete byKey[k]}});
 Object.keys(byKey).forEach(function(k){top.appendChild(byKey[k])});
 $$("#top > *").forEach(function(el){
  var z=cfg.sizes[jigKey("top",el)];
  el.style.zoom=z&&z!==1?z:"";
  if(typeof menuIsHidden==="function"&&menuIsHidden("top",jigKey("top",el)))
   el.style.display="none";
  if(typeof menuApplyItemStyle==="function")
   menuApplyItemStyle(el,"top",jigKey("top",el))});
 if(_jig.mode==="top")jigEnsureHandles()}
function jigEnsureHandles(){
 if(!_jig.mode)return;
 jigItems(_jig.mode).forEach(function(el){
  var k=jigKey(_jig.mode,el);
  if(_jig.mode==="top"&&(k==="sp"||k==="viewTitle"))return;
  if(el.querySelector(":scope > .jig-resize"))return;
  var h=document.createElement("span");
  h.className="jig-resize";h.textContent="⤡";h.title="拖动改大小";
  h.setAttribute("aria-hidden","true");
  el.appendChild(h)})}
function jigBar(){
 var bar=document.getElementById("jiggleBar");
 if(bar)return bar;
 bar=document.createElement("div");bar.id="jiggleBar";
 bar.innerHTML='<span id="jiggleLabel"></span>'
  +'<button type="button" id="jiggleReset">恢复默认</button>'
  +'<button type="button" class="jig-done" id="jiggleDone">完成</button>';
 document.body.appendChild(bar);
 bar.querySelector("#jiggleDone").addEventListener("click",function(){jigExit(true)});
 bar.querySelector("#jiggleReset").addEventListener("click",function(){jigReset()});
 return bar}
function jigLabel(txt){
 var l=document.getElementById("jiggleLabel");if(l)l.textContent=txt}
function jigEnter(mode){
 if(_jig.mode===mode){jigEnsureHandles();return}
 if(_jig.mode)jigExit(false);
 _jig.mode=mode;
 document.body.classList.add("jiggle-on");
 document.body.setAttribute("data-jiggle",mode);
 jigEnsureHandles();
 var names={top:"顶部菜单",tile:"主界面模块",dish:"菜品卡",table:"桌台卡"};
 var bar=jigBar();bar.classList.add("show");
 jigLabel(names[mode]+" · 按住拖动换位置 · 拖右下角改大小");
 bar.querySelector("#jiggleReset").textContent=
  (mode==="dish"||mode==="table")?"恢复大小":"恢复默认";
 if(navigator.vibrate)try{navigator.vibrate(25)}catch(e){}}
function jigSync(){
 var mode=_jig.mode;if(!mode||typeof S==="undefined"||!S)return;
 var keys=jigItems(mode).map(function(el){return jigKey(mode,el)}).filter(Boolean);
 if(mode==="top"){topLayoutCfg().order=keys}
 else if(mode==="tile"){
  if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
  var rest=(S.moduleLayout.order||[]).filter(function(k){return keys.indexOf(k)<0});
  S.moduleLayout.order=keys.concat(rest)}
 else{
  var arr=mode==="dish"?S.dishes:S.tables;
  if(Array.isArray(arr)){
   var set={};keys.forEach(function(k){set[k]=1});
   var byId={};arr.forEach(function(x){byId[x.id]=x});
   var qi=0;
   for(var i=0;i<arr.length;i++){
    if(set[arr[i].id]&&byId[keys[qi]])arr[i]=byId[keys[qi++]]}}}
 save()}
function jigExit(doRender){
 if(!_jig.mode)return;
 jigSync();
 var mode=_jig.mode;_jig.mode="";_jig.drag=null;_jig.resize=null;
 document.body.classList.remove("jiggle-on");
 document.body.removeAttribute("data-jiggle");
 $$(".jig-resize").forEach(function(h){h.remove()});
 var bar=document.getElementById("jiggleBar");if(bar)bar.classList.remove("show");
 if(mode==="tile")window._tileEdit=false;
 if(doRender)render()}
function jigReset(){
 var mode=_jig.mode;if(!mode)return;
 if(mode==="top"){S.topLayout={order:[],sizes:{}};applyTopLayout();save();jigEnsureHandles();
  toast("顶部菜单已恢复默认");return}
 if(mode==="tile"){S.moduleLayout={order:[],sizes:{},iconSizes:{}};
  S.buttonLayout={order:[],sizes:{},iconSizes:{}};save();jigExit(true);
  toast("主界面模块已恢复默认");return}
 if(S.cardSizes)S.cardSizes[mode]={};
 jigItems(mode).forEach(function(el){el.style.zoom=""});
 save();toast("卡片大小已恢复默认")}
function jigItemOf(e){
 var t=e.target;if(!t||!t.closest)return null;
 if(t.closest("#jiggleBar,#mask,#aiFab,#scrollNav,#langBar,.tile-tools,#menuPinPop"))return null;
 var card=t.closest(".module-grid .module-card");
 if(card)return{mode:"tile",el:card};
 card=t.closest(".dishes .dish");
 if(card)return{mode:"dish",el:card};
 card=t.closest(".grid-tables .table-card");
 if(card)return{mode:"table",el:card};
 var top=document.getElementById("top");
 if(top&&top.contains(t)){
  var el=t;while(el&&el.parentNode!==top)el=el.parentNode;
  if(el&&jigKey("top",el)!=="viewTitle")return{mode:"top",el:el}}
 return null}
function jigStartDrag(mode,el,x,y,pointerId){
 var r=el.getBoundingClientRect();
 _jig.drag={mode:mode,el:el,id:pointerId,sx:x,sy:y,ox:r.left,oy:r.top,moved:false};
 el.classList.add("jig-dragging")}
function jigDragMove(x,y){
 var d=_jig.drag;if(!d)return;
 var dx=x-d.sx,dy=y-d.sy;
 if(Math.abs(dx)+Math.abs(dy)>4)d.moved=true;
 var items=jigItems(d.mode);
 for(var i=0;i<items.length;i++){
  var sib=items[i];if(sib===d.el)continue;
  var r=sib.getBoundingClientRect();
  if(!r.width||y<r.top-16||y>r.bottom+16)continue;
  var after=!!(d.el.compareDocumentPosition(sib)&Node.DOCUMENT_POSITION_FOLLOWING);
  if(x<r.left+r.width/2&&!after){sib.parentNode.insertBefore(d.el,sib);break}
  if(x>=r.left+r.width/2&&after){
   sib.parentNode.insertBefore(d.el,sib.nextSibling);break}}
 d.el.style.transform="";
 var cur=d.el.getBoundingClientRect();
 d.el.style.transform="translate("+(d.ox+dx-cur.left)+"px,"+(d.oy+dy-cur.top)+"px) scale(1.04)"}
function jigEndDrag(){
 var d=_jig.drag;if(!d)return;
 d.el.classList.remove("jig-dragging");d.el.style.transform="";
 _jig.drag=null;jigSync();
 if(d.moved)_jig.suppress=Date.now()+350}
function jigStartResize(mode,el,x,y,pointerId){
 var start=1;
 if(mode==="tile"){
  var sizes=["s","m","l","w"];
  var cur=(S.moduleLayout&&S.moduleLayout.sizes[jigKey(mode,el)])||"m";
  start=Math.max(0,sizes.indexOf(cur))}
 else if(mode==="top")start=(topLayoutCfg().sizes[jigKey(mode,el)])||1;
 else start=(S.cardSizes&&S.cardSizes[mode]&&S.cardSizes[mode][jigKey(mode,el)])||1;
 _jig.resize={mode:mode,el:el,id:pointerId,sx:x,sy:y,start:start}}
function jigResizeMove(x,y){
 var rz=_jig.resize;if(!rz)return;
 var key=jigKey(rz.mode,rz.el);
 if(rz.mode==="tile"){
  var sizes=["s","m","l","w"],names=["小","中","大","整行"];
  var idx=Math.max(0,Math.min(3,rz.start+Math.round((x-rz.sx)/70)));
  sizes.forEach(function(sz){rz.el.classList.remove("tile-"+sz)});
  rz.el.classList.add("tile-"+sizes[idx]);
  if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
  if(!S.moduleLayout.sizes)S.moduleLayout.sizes={};
  S.moduleLayout.sizes[key]=sizes[idx];
  jigLabel("大小："+names[idx]);return}
 var scale=Math.max(.6,Math.min(1.8,rz.start+((x-rz.sx)+(y-rz.sy))/240));
 scale=Math.round(scale*100)/100;
 rz.el.style.zoom=scale===1?"":scale;
 if(rz.mode==="top")topLayoutCfg().sizes[key]=scale;
 else{
  if(!S.cardSizes)S.cardSizes={dish:{},table:{}};
  if(!S.cardSizes[rz.mode])S.cardSizes[rz.mode]={};
  S.cardSizes[rz.mode][key]=scale}
 jigLabel("大小："+Math.round(scale*100)+"%")}
function jigEndResize(){
 if(!_jig.resize)return;
 _jig.resize=null;save();_jig.suppress=Date.now()+350;
 var names={top:"顶部菜单",tile:"主界面模块",dish:"菜品卡",table:"桌台卡"};
 jigLabel(names[_jig.mode]+" · 按住拖动换位置 · 拖右下角改大小")}
function __fsc105695(__fsL105694){
if(__fsL105694.e.button!==undefined&&__fsL105694.e.button!==0)return {__r:1,v:undefined};
if(_jig.mode){
  if(__fsL105694.e.target.closest&&__fsL105694.e.target.closest("#jiggleBar,#menuPinPop"))return {__r:1,v:undefined};
  __fsL105694.handle=(__fsL105694.e.target.closest&&__fsL105694.e.target.closest(".jig-resize"));
  if(__fsL105694.handle){
   __fsL105694.host=(__fsL105694.handle.parentNode);
   __fsL105694.e.preventDefault();__fsL105694.e.stopPropagation();
   jigStartResize(_jig.mode,__fsL105694.host,__fsL105694.e.clientX,__fsL105694.e.clientY,__fsL105694.e.pointerId);return {__r:1,v:undefined};}
  __fsL105694.hit=(jigItemOf(__fsL105694.e));
  if(__fsL105694.hit&&__fsL105694.hit.mode===_jig.mode){
   if(__fsL105694.e.target.closest&&__fsL105694.e.target.closest(".tile-tools"))return {__r:1,v:undefined};
   __fsL105694.e.preventDefault();
   jigEnsureHandles();
   jigStartDrag(__fsL105694.hit.mode,__fsL105694.hit.el,__fsL105694.e.clientX,__fsL105694.e.clientY,__fsL105694.e.pointerId);return {__r:1,v:undefined};}
  _jig.suppress=Date.now()+400;
  jigExit(true);return {__r:1,v:undefined};}
}
function __fsc105696(__fsL105694){
if(__fsL105694.e.target.closest&&__fsL105694.e.target.closest("input,textarea,select"))return {__r:1,v:undefined};
__fsL105694.cand=(jigItemOf(__fsL105694.e));
if(!__fsL105694.cand)return {__r:1,v:undefined};
if(__fsL105694.cand.mode==="top"&&jigKey("top",__fsL105694.cand.el)==="sp")return {__r:1,v:undefined};
_jig.lp={mode:__fsL105694.cand.mode,el:__fsL105694.cand.el,x:__fsL105694.e.clientX,y:__fsL105694.e.clientY,id:__fsL105694.e.pointerId,
  timer:setTimeout(function(){
   var lp=_jig.lp;_jig.lp=null;if(!lp)return;
   jigEnter(lp.mode);
   jigStartDrag(lp.mode,lp.el,lp.x,lp.y,lp.id);
   _jig.lpPop=setTimeout(function(){
    if(_jig.drag&&!_jig.drag.moved&&_jig.drag.el===lp.el){
     jigEndDrag();_md.suppress=Date.now()+600;
     menuShowPin(lp.el,lp.mode,lp.x,lp.y)}},700)},800)}
}
document.addEventListener("pointerdown",function (e){var __fsL105694={__this:this,__args:arguments};__fsL105694.e=e;var __hs=[__fsc105695,__fsc105696];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105694);if(__o&&__o.__r)return __o.v}});
document.addEventListener("pointermove",function(e){
 if(_jig.lp&&e.pointerId===_jig.lp.id){
  if(Math.abs(e.clientX-_jig.lp.x)+Math.abs(e.clientY-_jig.lp.y)>14){
   clearTimeout(_jig.lp.timer);_jig.lp=null}
  return}
 if(_jig.resize&&e.pointerId===_jig.resize.id){
  e.preventDefault();jigResizeMove(e.clientX,e.clientY);return}
 if(_jig.drag&&e.pointerId===_jig.drag.id){
  e.preventDefault();jigDragMove(e.clientX,e.clientY)}},{passive:false});
document.addEventListener("touchmove",function(e){
 if(_jig.drag||_jig.resize)e.preventDefault()},{passive:false});
function jigPointerEnd(e){
 clearTimeout(_jig.lpPop);
 if(_jig.lp&&e.pointerId===_jig.lp.id){clearTimeout(_jig.lp.timer);_jig.lp=null}
 if(_jig.resize&&e.pointerId===_jig.resize.id)jigEndResize();
 if(_jig.drag&&e.pointerId===_jig.drag.id)jigEndDrag()}
document.addEventListener("pointerup",jigPointerEnd);
document.addEventListener("pointercancel",jigPointerEnd);
document.addEventListener("click",function(e){
 if(e.target.closest&&e.target.closest("#jiggleBar,#menuPinPop"))return;
 if(Date.now()<_jig.suppress){e.preventDefault();e.stopPropagation();return}
 if(_jig.mode){
  if(e.target.closest&&e.target.closest("#jiggleBar,.tile-tools"))return;
  var hit=jigItemOf(e);
  if(hit&&hit.mode===_jig.mode&&Date.now()<_jig.suppress){
   e.preventDefault();e.stopPropagation()}
  else if(hit&&hit.mode===_jig.mode&&_jig.mode==="top"){jigExit(true)}
  else if(hit&&hit.mode===_jig.mode){
   e.preventDefault();e.stopPropagation()}}},true);
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&_jig.mode)jigExit(true)});

/* ---------- 菜单/入口按键统一拖动排序 ----------
   所有菜单栏(.tabs/.cx-tabs/.ticket-tabs/.assist-tabs/.mem-jump/.grp-entries)
   和入口按键行(.row 里全是入口类按键)是同一个拖动池:
   菜单项与功能按键混在一起按住拖换位,长按松手弹出「置顶」。
   纯操作按键(确认/取消/删除/结账等)不拖。顺序存 S.menuOrders,
   预订菜单存 S.reserveMenuOrder(区块跟随),首页磁贴/顶部走原有长按抖动+置顶。 */
var _md={drag:null,lp:null,suppress:0,pinFor:null,sortKey:null};
var TOP_NAV_MODS=[["biz","营业"],["reserve","预订"],["call","等位"],["delivery","外卖"],
 ["members","会员"],["marketing","营销活动"],["store","店面设置"],["miniapp","小程序"],["stock","库存"],
 ["finance","财务"],["reports","报表"],["people","人员"],["group","集团管理"],
 ["smart","智能中心"],["devices","设备"],["printers","打印"],["tools","工具"],
 ["chat","通讯中心"],["system","系统设置"]];
function isFastFoodMode(){return bizModeName()==="快餐"}
function modeNavAllowed(v){var m=S.store.mode||"";var fast=["快餐","奶茶","咖啡","零售"].indexOf(m)>=0;
 if(m==="快餐"&&["biz","reserve","call","bakery"].indexOf(v)>=0)return false;
 if(fast&&["reserve","call"].indexOf(v)>=0)return false;
 if(m==="零售"&&v==="delivery")return false;
 if(["中餐","自助餐"].indexOf(m)>=0&&v==="delivery")return true;
 return true}
function topNavCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.topNav)S.theme.topNav={};
 var c=S.theme.topNav;
 if(c.show===undefined)c.show=true;
 if(!c.w)c.w=0;if(!c.h)c.h=48;if(!c.fs)c.fs=14;
 if(!c.fg)c.fg="#111111";if(!c.bg)c.bg="#ffffff";
 if(!Array.isArray(c.hidden))c.hidden=[];
 return c}
function hexLum(hex){
 var m=/^#?([0-9a-f]{6})$/i.exec(hex||"");if(!m)return 1;
 var n=parseInt(m[1],16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
 function f(v){v=v/255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}
 return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)}
function topNavFixContrast(c){
 var lb=hexLum(c.bg),lf=hexLum(c.fg);
 var ratio=(Math.max(lb,lf)+0.05)/(Math.min(lb,lf)+0.05);
 if(ratio>=4.5)return false;
 c.fg=lb<0.25?"#e8cf9e":(lb<0.6?"#ffffff":"#111111");
 return true}
/* split-gpt: menuPoolEls 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function menuPureOp(b){
 var a=(b.getAttribute("data-act")||"")+" "+(b.textContent||"").trim();
 return /(cancel|close|confirm|delete|remove|checkout|submit|logout|exit)/i.test(b.getAttribute("data-act")||"")
  ||/^(取消|确认|关闭|删除|确定|结账确认)$/.test((b.textContent||"").trim())}
function menuItemKey(b){
 return b.getAttribute("data-menu-id")
  ||[(b.getAttribute("data-act")||""),(b.getAttribute("data-v")||b.getAttribute("data-a")||""),
     (b.textContent||"").trim().replace(/\s+/g," ").slice(0,24)].join("|")}
/* split-gpt: menuPoolKey 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: menuPoolItems 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
