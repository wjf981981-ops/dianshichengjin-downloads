function guideForQuestion(q){
 q=String(q||"").replace(/怎么|如何|怎样|在哪|哪里|怎么办|能不能|可以吗/g,"");
 var best=null,bestScore=0;
 AI_GUIDES.forEach(function(g){
  var score=0;
  g[0].forEach(function(k){var kk=k.replace(/怎么|如何|怎样|在哪|哪里|怎么办|能不能|可以吗/g,"");if(kk&&q.toLowerCase().indexOf(kk.toLowerCase())>=0)score+=kk.length});
  if(score>bestScore){bestScore=score;best=g}});
 return best}
var guideState=null;
function guideFindTarget(t){
 if(!t)return null;
 if(/^[#.\[]/.test(t)){
  var el=$(t);if(el)return el;
  return null}
 var cands=$$("#view button,#view a,#view .card h3,#view h3,#top button,#modalBox button,#modalBox h2,#modalBox label");
 var hits=cands.filter(function(e){
  return (e.textContent||"").replace(/\s+/g,"").indexOf(t.replace(/\s+/g,""))>=0});
 if(!hits.length)return null;
 hits.sort(function(a,b){
  var aw=a.tagName==="BUTTON"?0:1,bw=b.tagName==="BUTTON"?0:1;
  if(aw!==bw)return aw-bw;
  return (a.textContent||"").length-(b.textContent||"").length});
 var hit=hits[0];
 if(hit.tagName==="H3"||hit.tagName==="H2"){
  var card=hit.closest?hit.closest(".card"):null;
  if(card)return card}
 return hit}
function guideClearHighlight(){
 $$(".guide-highlight").forEach(function(e){e.classList.remove("guide-highlight")})}
function __fsc101933(__fsL101932){
if(!guideState)return {__r:1,v:undefined};
__fsL101932.steps=(guideState.steps);__fsL101932.i=(guideState.i);__fsL101932.st=(__fsL101932.steps[__fsL101932.i]);
if(__fsL101932.st[0]&&view!==__fsL101932.st[0]){view=__fsL101932.st[0];curTable=null;render();viewTop()}
guideClearHighlight();
__fsL101932.card=($("#guideCard"));
if(!__fsL101932.card){__fsL101932.card=document.createElement("div");__fsL101932.card.id="guideCard";
  __fsL101932.card.setAttribute("role","dialog");__fsL101932.card.setAttribute("aria-label",assistantName()+"一步步引导");
  document.body.appendChild(__fsL101932.card)}
__fsL101932.card.innerHTML='<div class="g-head"><span>'+esc(assistantName())+'带你操作 · '+esc(guideState.title)+'</span>'
  +'<span class="g-step">第 '+(__fsL101932.i+1)+' / '+__fsL101932.steps.length+' 步</span>'
  +'</div>'
  +'<div class="g-title">'+esc(__fsL101932.st[2])+'</div>'
  +'<div class="g-text">'+esc(__fsL101932.st[3])+'</div>'
  +(guideState.ans?'<div class="g-ans">'+esc(guideState.ans)+"</div>":"")
  +'<div class="g-bar">'
  +(__fsL101932.i>0?'<button class="btn" data-guide="prev">上一步</button>':"")
  +'<button class="btn" data-guide="speak">🔊 重念</button>'
  +'<button class="btn" data-guide="voice-toggle">'+(aiVoiceReply?"🔇 静音":"🔊 开声音")+"</button>"
  +'<button class="btn" data-guide="exit">退出引导</button>'
  +'<button class="btn pri big g-next" data-guide="next">'
  +(__fsL101932.i<__fsL101932.steps.length-1?"下一步":"完成")+'</button></div>';
$$("#guideCard [data-guide]").forEach(function(b){
  b.addEventListener("click",function(){
   var a=b.getAttribute("data-guide");
    if(a==="next")guideNext();
    else if(a==="prev"){guideState.i=Math.max(0,guideState.i-1);guideShowStep();guideSpeak()}
    else if(a==="speak"){var was=aiVoiceReply;aiVoiceReply=true;guideSpeak();aiVoiceReply=was}
    else if(a==="voice-toggle"){aiVoiceReply=!aiVoiceReply;
     if(!aiVoiceReply)speakStop();guideShowStep();if(aiVoiceReply)guideSpeak()}
    else guideEnd(false)})});
}
function __fsc101934(__fsL101932){
setTimeout(function(){
  if(!guideState||guideState.i!==__fsL101932.i)return;
  /* 只点「下一步」也能走完：目标在订单/弹窗里时，先自动进到那一层再高亮 */
  if(!guideFindTarget(__fsL101932.st[1])){
   guideState.target=null;
   var auto=null;
   if(__fsL101932.st[1]==="#ot-people"||__fsL101932.st[1]==="开台点菜")
    auto=$(".table-card.neon-free");
   else if(__fsL101932.st[1]==="确认收款")
    auto=$('[data-act="checkout"]');
   else if(/checkout|send-order|\.dish/.test(__fsL101932.st[1]))
    auto=$(".table-card.neon-busy");
   if(auto)auto.click()}
  var el=guideFindTarget(__fsL101932.st[1]);
  guideState.target=el;
  if(el){expandFoldAncestors(el);el.classList.add("guide-highlight");
   try{el.scrollIntoView({block:"center",behavior:"smooth"})}catch(e){el.scrollIntoView()}}},80)
}
function guideShowStep(){var __fsL101932={__this:this,__args:arguments};var __hs=[__fsc101933,__fsc101934];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101932);if(__o&&__o.__r)return __o.v}}
function guideSpeak(){
 if(!guideState||!aiVoiceReply)return;
 var st=guideState.steps[guideState.i];
 speak("第"+(guideState.i+1)+"步，"+st[2]+"。"+st[3],true)}
function guideNext(){
 if(!guideState)return;
 if(guideState.i>=guideState.steps.length-1){guideEnd(true);return}
 guideState.i++;guideShowStep();guideSpeak()}
function guideEnd(done){
 guideClearHighlight();
 var card=$("#guideCard");if(card)card.remove();
 var title=guideState?guideState.title:"";
 guideState=null;
 if(done)toast(title+"已带你走完，就照这个操作")}
function startGuide(g,ans){
 if(!g)return;
 closeModal();
 guideState={title:g[1],steps:g[2],i:0,target:null,ans:ans||""};
 guideShowStep();guideSpeak()}
function fallbackGuide(q){
 q=String(q||"").replace(/怎么|如何|怎样|在哪|哪里|怎么办|能不能|可以吗/g,"");
 /* 问任何问题都有一步步引导：先按全局搜索索引找最相关入口，
    找不到就带到首页按模块找，并给转人工兜底，绝不只回一句话。 */
 var best=null,bestScore=0;
 (typeof GLOBAL_SETTINGS!=="undefined"?GLOBAL_SETTINGS:[])
  .concat(typeof GLOBAL_REPORTS!=="undefined"?GLOBAL_REPORTS:[])
  .forEach(function(e){
   var score=0;
   if(q.indexOf(e[0])>=0)score+=e[0].length*2;
   String(e[2]||"").split(" ").forEach(function(k){
    if(k&&q.indexOf(k)>=0)score+=k.length});
   if(score>bestScore){bestScore=score;best=e}});
 if(best&&bestScore>=2){
  return[[best[0]],best[0],[
   [best[1],best[3]?"#"+best[3]:best[0],"到「"+best[0]+"」","你要找的就在这里，我已经带你到这个界面，高亮处点开就是。"],
   [best[1],best[0],"照高亮处操作","看高亮的卡片或按钮，点开按里面的选项改，改完记得保存。"],
   [null,null,"还不对就转人工","如果不是你要的，点小助手选问问题，换个说法，或者点转人工，真人接着帮你。"]]]}
 return[[q],"带你找",[
  ["home",null,"先回首页","所有模块都在首页，营业、会员、打印、设备、系统设置都在这里。"],
  ["home",null,"按问题找模块","结账点菜找营业，打印机找打印，价格结账语音找系统设置，会员找会员。"],
  [null,null,"还找不到转人工","点小助手，换个说法再问我，或者点转人工，真人客服接着帮你。"]]]}
/* 点高亮处 = 做完这一步，自动进下一步（输入框除外，要先填） */
/* 巨型事件分发拆分：装修模块动作（原 switch 内 decor-* 分支原样搬出） */
function __fsc1556(L){
readMiniDecor();
L.dt=(DECOR_TEMPLATES.filter(function(t){
    return t[0]===L.el.getAttribute("data-v")})[0]);
if(L.dt){L.__up.dd=(ensureMiniDecor());L.__up.dd.theme=L.dt[0];L.__up.dd.layout=L.dt[2];
    L.__up.dd.components=decorCompNorm(L.dt[3]);window._decorSel=null;L.__up.dd.colors=decorDefaultColors(L.dt[0]);
    log("小程序装修","套用模板 "+L.dt[1]);save();render();
    scheduleMiniAutoPublish();toast("已套用「"+L.dt[1]+"」模板，自动发布中")}
return null
}
function __fsh1555(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1556];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1558(L){
readMiniDecor();
window._decorTplFmt=L.el.getAttribute("data-v");
render();
decorStay();
return null
}
function __fsh1557(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1558];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1560(L){
readMiniDecor();
L.ft=(decorFindTemplate(L.el.getAttribute("data-v")));
if(L.ft){L.__up.fd=(ensureMiniDecor());L.__up.fd.templateId=L.ft.id;L.__up.fd.homeStyle=L.ft.homeStyle;
    L.__up.fd.orderStyle=L.ft.orderStyle;L.__up.fd.layout=L.ft.layout;L.__up.fd.colors=Object.assign({},L.ft.colors);
    L.__up.fd.components=decorCompNorm(L.ft.comps.map(function(c){return{type:c,r:L.ft.radius}}));
    window._decorSel=null;window._miniPhonePage="home";
    log("小程序装修","套用业态模板 "+L.ft.format+"·"+L.ft.name);save();render();decorStay();
    scheduleMiniAutoPublish();toast("已套用「"+L.ft.format+" · "+L.ft.name+"」，自动发布中")}
return null
}
function __fsh1559(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1560];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1562(L){
readMiniDecor();
window._decorSlide=parseInt(L.el.getAttribute("data-i"),10)||0;
render();
return null
}
function __fsh1561(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1562];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1564(L){
readMiniDecor();
L.da=(ensureMiniDecor());L.at=(L.el.getAttribute("data-v"));
L._list=(decorCurComps(L.da));
if(DECOR_COMPS[L.at]&&L._list.length<30){
    L.__up.nc=(decorCompNorm([{id:decorCompId(),type:L.at}])[0]);
    if(L.at==="page"&&L.da.pages.length)L.__up.nc.link="page:"+L.da.pages[0].id;
    L._list.push(L.__up.nc);window._decorSel=L.__up.nc.id;
    save();render();decorStay();scheduleMiniAutoPublish();
    toast("已添加「"+L.__up.nc.name+"」，自动发布中")}
return null
}
function __fsh1563(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1564];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1566(L){
readMiniDecor();
L.dd2=(ensureMiniDecor());L.did=(L.el.getAttribute("data-v"));
L._l2=(decorCurComps(L.dd2));
L._n2=(L._l2.filter(function(c){return c.id!==L.did}));
L._l2.splice.apply(L._l2,[0,L._l2.length].concat(L._n2));
if(window._decorSel===L.did)window._decorSel=null;
save();
render();
decorStay();
scheduleMiniAutoPublish();
toast("组件已删除，自动发布中");
return null
}
function __fsh1565(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1566];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1568(L){
readMiniDecor();
L.dc=(ensureMiniDecor());L.dk=(L.el.getAttribute("data-v"));
L._l3=(decorCurComps(L.dc));
L.di=(L._l3.findIndex(function(c){return c.id===L.dk}));
L.dj=(L.di+parseInt(L.el.getAttribute("data-d"),10));
if(L.di>=0&&L.dj>=0&&L.dj<L._l3.length){
    L.__up._mv=(L._l3.splice(L.di,1)[0]);
    L._l3.splice(L.dj,0,L.__up._mv);window._decorSel=L.dk;
    save();render();decorStay();scheduleMiniAutoPublish()}
return null
}
