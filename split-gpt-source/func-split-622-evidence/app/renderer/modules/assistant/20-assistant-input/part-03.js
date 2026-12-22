/* split-deep2: modules/assistant/20-assistant-input.js 第1567-2260行 (part 3/3), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc101991(__fsL101990){
__fsL101990.parts=(noteParts(__fsL101990.it));
__fsL101990.chips=($$("#modalBox .note-chip.on").map(function(c){return c.getAttribute("data-n")}));
__fsL101990.words=__fsL101990.words;
if(__fsL101990.kind==="taste"){
  __fsL101990.ttxt=((($("#taste-new")||{}).value||"").trim().replace(/\s+/g,""));
  if(__fsL101990.ttxt){
   S.settings.customTastes=S.settings.customTastes||[];
   if(S.settings.customTastes.indexOf(__fsL101990.ttxt)<0)S.settings.customTastes.push(__fsL101990.ttxt);
   if(__fsL101990.chips.indexOf(__fsL101990.ttxt)<0)__fsL101990.chips.push(__fsL101990.ttxt)}
  __fsL101990.words=__fsL101990.chips.concat(__fsL101990.parts.method,__fsL101990.parts.custom)}
 else{
  __fsL101990.txt=(($("#note-text")||{}).value||"");
  __fsL101990.words=__fsL101990.parts.taste.concat(__fsL101990.chips,__fsL101990.txt.trim()?__fsL101990.txt.trim().split(/\s+/):[])}
__fsL101990.it.note=__fsL101990.words.filter(function(w,i){return __fsL101990.words.indexOf(w)===i}).join(" ");
__fsL101990._dish=(typeof dishById==="function"?dishById(__fsL101990.it.dishId):null);
__fsL101990._fee=(__fsL101990._dish&&__fsL101990._dish.addonFee>0?__fsL101990._dish.addonFee:(S.store.mode==="奶茶"?modeCfg().teaAddon:0));
__fsL101990._ws=(__fsL101990.it.note.split(/\s+/).filter(Boolean));
__fsL101990._paid=({"加一份浓缩":5,"燕麦奶":3,"豆奶":3,"加奶油":3,"加焦糖糖浆":2,"加香草糖浆":2,"加珍珠":3});
}
function __fsc101992(__fsL101990){
__fsL101990._n=(__fsL101990._ws.filter(function(w){return w.indexOf("加")===0&&w!=="加急"&&w!=="加辣"&&w!=="加一份浓缩"}).length);
__fsL101990._newAddon=(S.store.mode==="咖啡"
  ?__fsL101990._ws.reduce(function(a,w){return a+(__fsL101990._paid[w]||0)},0)
  :Math.round(__fsL101990._n*__fsL101990._fee*100)/100);__fsL101990._oldAddon=(__fsL101990.it._addonInPrice||0);
__fsL101990._newCup=(/超大杯/.test(__fsL101990.it.note)?6:/(^|\s)大杯(\s|$)/.test(__fsL101990.it.note)
  ?(S.store.mode==="咖啡"?3:modeCfg().teaLarge):0);
__fsL101990._oldCup=(__fsL101990.it._cupInPrice||0);
if(__fsL101990._newAddon!==__fsL101990._oldAddon||__fsL101990._newCup!==__fsL101990._oldCup){
  __fsL101990.it.price=Math.round((__fsL101990.it.price+__fsL101990._newAddon-__fsL101990._oldAddon+__fsL101990._newCup-__fsL101990._oldCup)*100)/100;
  __fsL101990.it._addonInPrice=__fsL101990._newAddon;__fsL101990.it._cupInPrice=__fsL101990._newCup}
}
function applyNote(it,kind){var __fsL101990={__this:this,__args:arguments};__fsL101990.it=it;__fsL101990.kind=kind;var __hs=[__fsc101991,__fsc101992];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101990);if(__o&&__o.__r)return __o.v}}
/* ---------- AI语音点餐：说菜名/数量/口味/规格 → 预览清单改数量 → 确认下单 ----------
   识别用浏览器 SpeechRecognition（zh-CN，连续听，可多句追加）；
   不支持/未授权时面板写明原因，打字输入走同一套解析。确认前不进订单。 */
var voiceCtx="table",voiceRec=null,voiceTimer=null,voiceHeardFinal=false;
var voiceDraft=[],voiceBlocked=[],voiceSuggest=[];
function voiceSetStatus(txt,listening){
 var s=document.getElementById("voiceStatus");if(s)s.textContent=txt;
 var m=document.getElementById("voiceMic");
 if(m){m.classList.toggle("listening",!!listening);
  m.setAttribute("aria-label",listening?"正在听，点一下停止":"点一下开始说话")}
 var btn=document.getElementById("voiceBtn");
 if(btn){btn.classList.toggle("listening",!!listening);
  btn.textContent=listening?"正在听…说菜名":"AI语音点餐"}}
function voiceStop(){
 clearTimeout(voiceTimer);
 if(voiceRec){var r=voiceRec;voiceRec=null;
  r.onresult=r.onerror=r.onend=r.onstart=null;
  try{r.stop()}catch(e){}}
 voiceSetStatus(document.getElementById("voiceStatus")?
  document.getElementById("voiceStatus").textContent:"",false)}
function voiceDraftTotal(){
 return voiceDraft.reduce(function(a,i){return a+i.price*i.qty},0)}
function voiceDraftHtml(){
 if(!voiceDraft.length&&!voiceBlocked.length&&!voiceSuggest.length)
  return '<div class="muted" style="margin-top:10px">说菜名、数量、口味，如「两份回锅肉少辣，再来一份冰粉」</div>';
 var h="";
 if(voiceDraft.length){
  h+='<div style="text-align:left;margin-top:12px">'
   +voiceDraft.map(function(i,idx){
     return '<div class="row" style="align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow"><b>'+esc(i.name)+'</b>'
      +(i.spec?' <span class="tag">'+esc(i.spec.label)+'</span>':"")
      +(i.note?' <span class="muted">'+esc(i.note)+'</span>':"")
      +'<br><span class="muted">'+money(i.price)+' × '+i.qty+'</span></span>'
      +'<button class="btn" data-act="voice-draft-qty" data-i="'+idx+'" data-d="-1" aria-label="减少">−</button>'
      +'<b style="min-width:28px;text-align:center">'+i.qty+'</b>'
      +'<button class="btn" data-act="voice-draft-qty" data-i="'+idx+'" data-d="1" aria-label="增加">＋</button>'
      +'<button class="btn danger" data-act="voice-draft-del" data-i="'+idx+'">删除</button></div>'}).join("")
   +'<div class="row" style="margin-top:10px"><span>合计</span><span class="grow"></span>'
   +'<span class="money" style="font-size:22px">'+money(voiceDraftTotal())+'</span></div></div>'}
 if(voiceBlocked.length)
  h+='<div style="margin-top:10px;color:#b42318;font-weight:800">'
   +esc(voiceBlocked.join("、"))+'</div>';
 if(voiceSuggest.length)
  h+='<div style="margin-top:10px"><span class="muted">没听清，是这些吗：</span>'
   +voiceSuggest.map(function(n){
     return '<button class="note-chip" data-act="voice-suggest" data-t="'+esc(n)+'">'+esc(n)+'</button>'}).join("")
   +'</div>';
 return h}
function voiceRenderDraft(){
 var el=document.getElementById("voiceResult");
 if(el)el.innerHTML=voiceDraftHtml();
 var c=document.getElementById("voiceConfirmBtn");
 if(c)c.disabled=!voiceDraft.length;
 var s=document.getElementById("voiceSendBtn");
 if(s)s.disabled=!voiceDraft.length}
function voiceModal(ctx){
 var examples=["两份回锅肉 少辣","回锅肉两份不要香菜，再来一份冰粉","三份米饭 不要香菜"];
 var sendLabel=ctx==="table"?"下单到后厨":ctx==="pre"?"加入预点菜":"加入订单";
 showModal("<h2>AI语音点餐</h2>"
  +'<div class="voice-panel">'
  +'<button class="voice-mic" id="voiceMic" data-act="voice-start" aria-label="点一下开始说话">'
  +'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg></button>'
  +'<div class="voice-status" id="voiceStatus"></div>'
  +'<div class="voice-heard" id="voiceHeard"></div>'
  +'<div class="voice-result" id="voiceResult"></div>'
  +'<div class="row" style="justify-content:center;margin-top:14px">'
  +examples.map(function(x){return '<button class="note-chip" data-act="voice-example" data-t="'+x+'">'+x+"</button>"}).join("")
  +"</div></div>"
  +'<label class="f" style="margin-top:16px"><span>打字</span>'
  +'<input id="voice-text" placeholder=""></label>'
  +'<div class="foot"><button class="btn" data-act="voice-close">完成关闭</button>'
  +'<button class="btn" data-act="voice-clear">清空</button>'
  +'<button class="btn" data-act="voice-text-add" data-ctx="'+ctx+'">识别加入清单</button>'
  +(ctx==="table"?'<button class="btn teal big" id="voiceConfirmBtn" data-act="voice-confirm" disabled>只加入订单</button>':"")
  +'<button class="btn pri big" id="voiceSendBtn" data-act="voice-confirm-send" disabled>'+sendLabel+'</button></div>',true);
 voiceRenderDraft()}
function voiceShowResult(r){
 voiceRenderDraft();
 if(r&&r.added&&r.added.length)
  voiceSetStatus("已识别："+r.added.join("、")+"，确认后下单",!!voiceRec);
 else if(r&&r.removed&&r.removed.length)
  voiceSetStatus("已去掉："+r.removed.join("、"),!!voiceRec);
 else voiceSetStatus("未识别菜名，再说一次或打字",!!voiceRec)}
function __fsc101994(__fsL101993){
if(voiceRec){voiceStop();voiceSetStatus("已停止",false);return {__r:1,v:undefined};}
__fsL101993.SR=(window.SpeechRecognition||window.webkitSpeechRecognition);
if(!__fsL101993.SR){voiceSetStatus("不支持语音识别，打字也能点",false);
  __fsL101993.inp=(document.getElementById("voice-text"));if(__fsL101993.inp)__fsL101993.inp.focus();return {__r:1,v:undefined};}
if(!window.isSecureContext){voiceSetStatus("麦克风不可用，打字也能点",false);return {__r:1,v:undefined};}
voiceHeardFinal=false;
__fsL101993.rec=(new __fsL101993.SR());
voiceRec=__fsL101993.rec;
__fsL101993.rec.lang=(S.settings.voice&&S.settings.voice.lang)||"zh-CN";
__fsL101993.rec.interimResults=true;
__fsL101993.rec.continuous=true;
__fsL101993.rec.maxAlternatives=1;
__fsL101993.doneIdx=(0);
voiceSetStatus("正在打开麦克风",true);
__fsL101993.rec.onstart=function(){voiceSetStatus("正在听，说菜名数量口味",true)};
}
function __fsc101995(__fsL101993){
__fsL101993.rec.onresult=function(e){
  var interim="";
  for(__fsL101993.i=(e.resultIndex);__fsL101993.i<e.results.length;__fsL101993.i++){
   if(e.results[__fsL101993.i].isFinal){
    if(__fsL101993.i<__fsL101993.doneIdx)continue;__fsL101993.doneIdx=__fsL101993.i+1;
    var text=e.results[__fsL101993.i][0].transcript.trim();
    if(!text)continue;
    voiceHeardFinal=true;
    var heard=document.getElementById("voiceHeard");if(heard)heard.textContent=text;
    var inp2=document.getElementById("voice-text");if(inp2)inp2.value=text;
    voiceHandleText(text);
   }else interim+=e.results[__fsL101993.i][0].transcript}
  if(interim){
   var h2=document.getElementById("voiceHeard");if(h2)h2.textContent=interim}};
__fsL101993.rec.onerror=function(e){
  var msgs={"not-allowed":"麦克风未授权，打字也能点",
   "service-not-allowed":"语音识别不可用，打字也能点",
   "no-speech":"未听到声音",
   "audio-capture":"未找到麦克风",
   "network":"语音识别未连接，打字也能点",
   "language-not-supported":"不支持语音识别，打字也能点"};
  if(e.error!=="aborted")voiceSetStatus(msgs[e.error]||"语音识别出错 "+e.error,false)};
}
function __fsc101996(__fsL101993){
__fsL101993.rec.onend=function(){
  if(voiceRec===__fsL101993.rec)voiceRec=null;
  clearTimeout(voiceTimer);
  var s=document.getElementById("voiceStatus");
  if(s&&/正在听|正在打开/.test(s.textContent)&&!voiceHeardFinal)
   voiceSetStatus("未听到声音，点麦克风再说",false);
  else voiceSetStatus(s?s.textContent:"",false)};
try{__fsL101993.rec.start()}catch(e){voiceRec=null;
  voiceSetStatus("语音启动失败，打字也能点",false);return {__r:1,v:undefined};}
clearTimeout(voiceTimer);
voiceTimer=setTimeout(function(){
  if(voiceRec&&!voiceHeardFinal)voiceSetStatus("正在听，说菜名数量口味",true)},9000)
}
function voiceStart(){var __fsL101993={__this:this,__args:arguments};var __hs=[__fsc101994,__fsc101995,__fsc101996];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101993);if(__o&&__o.__r)return __o.v}}
function voiceOrder(ctx){
 voiceCtx=ctx;voiceDraft=[];voiceBlocked=[];voiceSuggest=[];
 voiceModal(ctx);voiceStart()}
var CN_NUM={"一":1,"二":2,"两":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9,"十":10};
function cnNumVal(s){
 if(/^[0-9]+$/.test(s))return parseInt(s,10);
 if(s==="十")return 10;
 var m=s.match(/^([一二两三四五六七八九])?十([一二两三四五六七八九])?$/);
 if(m)return (m[1]?CN_NUM[m[1]]:1)*10+(m[2]?CN_NUM[m[2]]:0);
 return CN_NUM[s]||1}
function voiceNormalize(text){
 return String(text||"")
  .replace(/不要辣|不放辣|免辣|一点辣都不要/g,"不辣")
  .replace(/辣一点|再辣点|多放辣/g,"加辣")
  .replace(/不要放香菜|不放香菜|免香菜/g,"不要香菜")
  .replace(/不要放葱|不放葱|免葱/g,"不要葱")
  .replace(/不要放姜|不放姜/g,"不要姜")
  .replace(/不要放蒜|不放蒜/g,"不要蒜")
  .replace(/半糖/g,"五分糖").replace(/少糖/g,"三分糖")
  .replace(/不加糖|不要糖/g,"无糖")
  .replace(/不要冰|不加冰/g,"去冰").replace(/少点冰/g,"少冰")
  .replace(/[，。；;、]/g," ")}
function voiceNoteWords(){
 var out=[];noteGroups().forEach(function(g){
  g[1].forEach(function(n){out.push({w:n,g:g[0]})})});
 (S.settings.customMethods||[]).filter(Boolean).forEach(function(n){
  out.push({w:n,g:"自定义做法"})});
 return out}
function voiceNotesIn(seg,globalNotes){
 var single={"辣度":1,"甜度":1,"冰量":1,"杯型":1,"锅底":1,"喝法":1,"包装":1};
 var found=[];
 voiceNoteWords().forEach(function(n){
  var idx=seg.indexOf(n.w);
  if(idx>=0)found.push({w:n.w,g:n.g,idx:idx})});
 found.sort(function(a,b){return a.idx-b.idx});
 var byGroup={},out=[];
 found.forEach(function(f){
  if(single[f.g])byGroup[f.g]=f.w;
  else if(out.indexOf(f.w)<0)out.push(f.w)});
 Object.keys(byGroup).forEach(function(g){
  if(out.indexOf(byGroup[g])<0)out.push(byGroup[g])});
 (globalNotes||[]).forEach(function(n){
  if(out.indexOf(n)<0)out.push(n)});
 return out}
function __fsc102000(__fsL101997){
__fsL101997.d=(__fsL101997.h.d);
if(__fsL101997.d.soldout){voiceBlocked.push(__fsL101997.d.name+" 已沽清");return {__r:1,v:undefined};}
if(!dishMarketState(__fsL101997.d,ctxMarketTable(__fsL101997.__up.ctx)).ok){
   voiceBlocked.push(__fsL101997.d.name+" 不在可点市别");return {__r:1,v:undefined};}
__fsL101997.prevEnd=(__fsL101997.hi>0?__fsL101997.__up.hits[__fsL101997.hi-1].end:0);
__fsL101997.nextIdx=(__fsL101997.hi<__fsL101997.__up.hits.length-1?__fsL101997.__up.hits[__fsL101997.hi+1].idx:__fsL101997.__up.text.length);
__fsL101997.before=(__fsL101997.__up.text.slice(__fsL101997.prevEnd,__fsL101997.h.idx));
__fsL101997.after=(__fsL101997.__up.text.slice(__fsL101997.h.end,__fsL101997.nextIdx));
__fsL101997.qty=(1);__fsL101997.qm=__fsL101997.qm;
__fsL101997.qm=__fsL101997.after.match(/^\s*(?:x|×|\*)\s*([0-9]+)/i)
   ||__fsL101997.after.match(/^\s*([0-9]+|[一二两三四五六七八九十]+)\s*(份|个|碗|盘|瓶|杯|串|只|条)/)
   ||__fsL101997.before.match(/([0-9]+|[一二两三四五六七八九十]+)\s*(份|个|碗|盘|瓶|杯|串|只|条)?\s*(?:的)?\s*$/);
if(__fsL101997.qm)__fsL101997.qty=Math.min(999,Math.max(1,cnNumVal(__fsL101997.qm[1])));
__fsL101997.spec=(null);__fsL101997.seg=(__fsL101997.before+" "+__fsL101997.after);
if(dishHasSpec(__fsL101997.d)){
   __fsL101997.specMap=([["小份",__fsL101997.d.specSmall],["中份",__fsL101997.d.specMid],["大份",__fsL101997.d.specLarge]]);
   for(__fsL101997.si=(0);__fsL101997.si<__fsL101997.specMap.length;__fsL101997.si++){
    if(__fsL101997.seg.indexOf(__fsL101997.specMap[__fsL101997.si][0])>=0&&__fsL101997.specMap[__fsL101997.si][1]>0){
     __fsL101997.spec={label:__fsL101997.specMap[__fsL101997.si][0],price:__fsL101997.specMap[__fsL101997.si][1]};break}}}
__fsL101997.beforeNear=(__fsL101997.before.split(/再来|还有|另外|然后|加一|和/).pop());
if(__fsL101997.hi>0&&/([0-9]+|[一二两三四五六七八九十]+)\s*(份|个|碗|盘|瓶|杯|串|只|条)\s*$/.test(__fsL101997.beforeNear))
   __fsL101997.beforeNear="";
if(__fsL101997.beforeNear.length>12)__fsL101997.beforeNear=__fsL101997.beforeNear.slice(-12);
__fsL101997.notes=(voiceNotesIn(__fsL101997.beforeNear+" "+__fsL101997.after,__fsL101997.__up.globalNotes));
}
function __fsc102001(__fsL101997){
if(__fsL101997.spec)__fsL101997.notes=__fsL101997.notes.filter(function(n){return n!==__fsL101997.spec.label});
__fsL101997.note=(__fsL101997.notes.join(" "));
__fsL101997.price=(__fsL101997.spec?__fsL101997.spec.price:dishPriceNow(__fsL101997.d,ctxMarketTable(__fsL101997.__up.ctx)).price);
__fsL101997.ex=(voiceDraft.filter(function(i){
   return i.dishId===__fsL101997.d.id&&i.note===__fsL101997.note
    &&((i.spec&&i.spec.label)||"")===((__fsL101997.spec&&__fsL101997.spec.label)||"")})[0]);
if(__fsL101997.ex)__fsL101997.ex.qty=Math.min(999,__fsL101997.ex.qty+__fsL101997.qty);
  else voiceDraft.push({dishId:__fsL101997.d.id,name:__fsL101997.d.name,qty:__fsL101997.qty,note:__fsL101997.note,
   spec:__fsL101997.spec,price:__fsL101997.price});
__fsL101997.__up.added.push(__fsL101997.d.name+"x"+__fsL101997.qty+(__fsL101997.note?"（"+__fsL101997.note+"）":""))
}
function __fsd101999(Lup,__this,__args,h,hi){var __fsL101997={__up:Lup,__this:__this,__args:__args};__fsL101997.h=h;__fsL101997.hi=hi;var __hs=[__fsc102000,__fsc102001];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101997);if(__o&&__o.__r)return __o.v}}
function __fsp101998(__fsL101997){return (function (h,hi){return __fsd101999(__fsL101997,this,arguments,h,hi)})}
function __fsc102002(__fsL101997){
__fsL101997.text=voiceNormalize(__fsL101997.text);
__fsL101997.added=([]);__fsL101997.removed=([]);
voiceBlocked=[];
voiceSuggest=[];
__fsL101997.delM=(__fsL101997.text.match(/(?:删掉|删除|取消|不要|去掉)\s*([^\s]+?)(?:了|$)/));
__fsL101997.dishesByLen=(S.dishes.slice().sort(function(a,b){return b.name.length-a.name.length}));
if(__fsL101997.delM&&voiceDraft.length){
  __fsL101997.target=(__fsL101997.dishesByLen.filter(function(d){return __fsL101997.delM[1].indexOf(d.name)>=0})[0]);
  if(__fsL101997.target){
   __fsL101997.before=(voiceDraft.length);
   voiceDraft=voiceDraft.filter(function(i){return i.dishId!==__fsL101997.target.id});
   if(voiceDraft.length<__fsL101997.before){__fsL101997.removed.push(__fsL101997.target.name);
    return {__r:1,v:({added:__fsL101997.added,soldout:[],removed:__fsL101997.removed})};}}}
__fsL101997.globalNotes=([]);
__fsL101997.gIdx=(__fsL101997.text.search(/都|全部|全都/));
if(__fsL101997.gIdx>=0)__fsL101997.globalNotes=voiceNotesIn(__fsL101997.text.slice(__fsL101997.gIdx),[]);
__fsL101997.hits=([]);__fsL101997.used=([]);
__fsL101997.dishesByLen.forEach(function(d){
  var from=0;
  while(true){
   var idx=__fsL101997.text.indexOf(d.name,from);
   if(idx<0)break;
   from=idx+d.name.length;
   var overlap=__fsL101997.used.some(function(u){return idx<u[1]&&idx+d.name.length>u[0]});
   if(overlap)continue;
   __fsL101997.used.push([idx,idx+d.name.length]);
   __fsL101997.hits.push({d:d,idx:idx,end:idx+d.name.length})}});
__fsL101997.hits.sort(function(a,b){return a.idx-b.idx});
void((__fsL101997.hits).forEach(__fsp101998(__fsL101997)));
if(!__fsL101997.hits.length){
  /* 没匹配：按共同字推荐相近菜名，点一下加入 */
  __fsL101997.chars=(__fsL101997.text.replace(/\s/g,"").split(""));
  voiceSuggest=S.dishes.filter(function(d){return !d.soldout})
   .map(function(d){
    var score=0;
    d.name.split("").forEach(function(c){if(__fsL101997.chars.indexOf(c)>=0)score++});
    return{name:d.name,score:score}})
   .filter(function(x){return x.score>=2})
   .sort(function(a,b){return b.score-a.score})
   .slice(0,6).map(function(x){return x.name})}
return {__r:1,v:({added:__fsL101997.added,soldout:voiceBlocked,removed:__fsL101997.removed})};
}
function parseVoice(text,ctx){var __fsL101997={__this:this,__args:arguments};__fsL101997.text=text;__fsL101997.ctx=ctx;var __hs=[__fsc102002];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101997);if(__o&&__o.__r)return __o.v}}
function voiceHandleText(text){
 var t=String(text||"").trim();
 if(!t)return;
 if(/确认下单|就这些|下单吧|可以了下单/.test(t)&&voiceDraft.length){
  voiceConfirm(true);return}
 if(/^(取消|不要了|清空)$/.test(t)){
  voiceDraft=[];voiceBlocked=[];voiceSuggest=[];
  voiceRenderDraft();voiceSetStatus("已清空清单",!!voiceRec);return}
 voiceShowResult(parseVoice(t,voiceCtx))}
function __fsc102004(__fsL102003){
__fsL102003.t=(tableById(curTable));
__fsL102003.news=(__fsL102003.t?__fsL102003.t.order.filter(function(i){return i.status==="new"}):[]);
if(__fsL102003.t&&__fsL102003.news.length){
   __fsL102003.news.forEach(function(i){i.status="sent"});
   opLog(__fsL102003.t.waiter||"收银台（老板）",__fsL102003.t.waiter?"服务员":"老板","点菜",__fsL102003.t.name,
    __fsL102003.news.reduce(function(a,i){return a+i.price*i.qty},0),
    "语音下单到后厨 "+__fsL102003.news.map(function(i){return i.name+"x"+i.qty}).join("、"));
   __fsL102003.pj=(printKitchenTickets(__fsL102003.t,__fsL102003.news));
   save();render();
   if(__fsL102003.pj&&__fsL102003.pj.skipped&&__fsL102003.pj.reason==="tableware")toast("已送单（餐具不打后厨）");
   else if(__fsL102003.pj&&__fsL102003.pj.skipped)toast("已送单，但后厨自动打印已关闭，未出单，请到打印记录补打");
   else toast("已确认下单，后厨打印中"+(__fsL102003.pj&&__fsL102003.pj.printerName?"（"+__fsL102003.pj.printerName+"）":""));
   try{speak("好的，已下单"+__fsL102003.names.join("、"),true)}catch(e){}
   return {__r:1,v:undefined};}
toast("已加入订单："+__fsL102003.names.join("、"))
}
function __fsc102006(__fsL102003){
toast((__fsL102003.ctx==="pre"?"已加入预点菜：":"已加入订单：")+__fsL102003.names.join("、"));
try{speak("好的，已加入"+__fsL102003.names.join("、"),true)}catch(e){}
}
function __fsc102008(__fsL102003){
if(!voiceDraft.length){toast("清单是空的，先说菜名");return {__r:1,v:undefined};}
__fsL102003.ctx=(voiceCtx);
__fsL102003.order=(__fsL102003.ctx==="fast"?S.fastCart:__fsL102003.ctx==="pre"?preItems()
  :(tableById(curTable)||{order:[]}).order);
__fsL102003.names=([]);
voiceDraft.forEach(function(i){
  var d=S.dishes.filter(function(x){return x.id===i.dishId})[0];
  if(!d)return;
  addToOrder(__fsL102003.order,d,i.qty,i.note,0,i.spec,ctxMarketTable(__fsL102003.ctx));
  __fsL102003.names.push(i.name+"x"+i.qty)});
voiceDraft=[];
voiceBlocked=[];
voiceSuggest=[];
voiceStop();
closeModal();
save();
render();
}
function __fsc102009(__fsL102003){
if(__fsL102003.send&&__fsL102003.ctx==="table"){var __fso102005=__fsc102004(__fsL102003);if(__fso102005&&(__fso102005.__r||__fso102005.__b||__fso102005.__c))return __fso102005;}else{var __fso102007=__fsc102006(__fsL102003);if(__fso102007&&(__fso102007.__r||__fso102007.__b||__fso102007.__c))return __fso102007;}
}
function voiceConfirm(send){var __fsL102003={__this:this,__args:arguments};__fsL102003.send=send;var __hs=[__fsc102008,__fsc102009];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102003);if(__o&&__o.__r)return __o.v}}
/* ---------- 全局动作 ---------- */
function orderOf(ctx){return ctx==="fast"?S.fastCart:ctx==="pre"?preItems():(tableById(curTable)||{order:[]}).order}
function download(name,text,type){var a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob([text],{type:type||"text/plain"}));a.download=name;a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href)},2000)}
/* ---------- 备份/导出/迁移文件一律不含会员数据 ----------
   会员名单、手机号、余额、积分、储值流水、优惠券持有记录、客情档案整段剔除；
   账单/桌台/挂单/预订/等位里的会员字段和手机号清掉；日志里的手机号和会员卡号打码。
   菜品会员价是价格不是会员数据，备份里改名 memberPrice，导入时还原。
   导入任何备份都不恢复会员：本机会员原样保留，新电脑导入后会员为空。 */
var BACKUP_NO_MEMBER_NOTE="本备份不含会员数据：会员名单、手机号、余额、积分、储值流水、优惠券持有记录均已剔除，导入不恢复会员。";
function __fsc102011(__fsL102010){
__fsL102010.stripMemberFields=function stripMemberFields(o){
  if(!o||typeof o!=="object")return;
  ["memberId","memberName","memberPhone","memberCardNo","cardNo"]
   .forEach(function(k){delete o[k]})};
__fsL102010.scrubText=function scrubText(v){
  if(typeof v!=="string")return v;
  var out=v.replace(/1[3-9]\d{9}/g,"***").replace(/HY\d{6,}/gi,"***")
   .replace(/(secret|token|password|passwd|api[_-]?key|密钥|密码|令牌)\s*[:=]?\s*[^\s,;，；]+/gi,"$1***")
   .replace(/\bsecret[-_\w]*/gi,"***").replace(/\b[0-9a-f]{40,}\b/gi,"***");
  __fsL102010.secrets.forEach(function(s){if(s.length>=4)out=out.split(s).join("***")});
  return out};
__fsL102010.scrubLogs=function scrubLogs(arr){
  if(!Array.isArray(arr))return;
  arr.forEach(function(x){
   if(!x||typeof x!=="object")return;
   ["act","detail","text","note","desc"].forEach(function(k){
    if(x[k])x[k]=__fsL102010.scrubText(x[k])})})};
}
function __fsc102012(__fsL102010){
__fsL102010.data=(JSON.parse(JSON.stringify(__fsL102010.src||S)));
__fsL102010.secrets=([]);
(__fsL102010.data.members||[]).forEach(function(m){
  if(m.phone)__fsL102010.secrets.push(String(m.phone));
  if(m.cardNo)__fsL102010.secrets.push(String(m.cardNo))});
delete __fsL102010.data.members;
delete __fsL102010.data.memberLedger;
delete __fsL102010.data.memberLedgerArchive;
(__fsL102010.data.dvrs||[]).forEach(function(d){delete d.pass});
delete __fsL102010.data.custFiles;
delete __fsL102010.data.custTasks;
(__fsL102010.data.dishes||[]).forEach(function(d){
  if(d.member!=null){d.memberPrice=d.member;delete d.member}});
(__fsL102010.data.bills||[]).forEach(__fsL102010.stripMemberFields);
(__fsL102010.data.tables||[]).forEach(function(t){__fsL102010.stripMemberFields(t);delete t.member});
(__fsL102010.data.holds||[]).forEach(__fsL102010.stripMemberFields);
(__fsL102010.data.reservations||[]).forEach(function(r){__fsL102010.stripMemberFields(r);delete r.phone});
(__fsL102010.data.queue||[]).forEach(function(q){__fsL102010.stripMemberFields(q);delete q.phone});
}
function __fsc102013(__fsL102010){
if(__fsL102010.data.smsQueue)__fsL102010.data.smsQueue=[];
__fsL102010.scrubLogs(__fsL102010.data.logs);
__fsL102010.scrubLogs(__fsL102010.data.accountOps);
if(__fsL102010.data.security)__fsL102010.scrubLogs(__fsL102010.data.security.events);
if(__fsL102010.data.wechat)__fsL102010.scrubLogs(__fsL102010.data.wechat.pushLog);
delete __fsL102010.data.couponUseLog;
delete __fsL102010.data.couponVerifyLog;
delete __fsL102010.data.groupBuyLog;
delete __fsL102010.data.comm;
(function scrubDeep(o){
  if(!o||typeof o!=="object")return;
  if(Array.isArray(o)){o.forEach(scrubDeep);return}
  Object.keys(o).forEach(function(k){
   if(/secret|token|passHash|password|managerCode|apiKey|^pass$|pinHash|unlockCode/i.test(k)){delete o[k];return}
   if(/^(phone|memberPhone|cardNo|memberCardNo|taxNo|invoiceEmail)$/.test(k)){delete o[k];return}
   if(typeof o[k]==="string")o[k]=__fsL102010.scrubText(o[k]);else scrubDeep(o[k])})})(__fsL102010.data);
if(__fsL102010.data.backupMail)__fsL102010.data.backupMail.enabled=false;
__fsL102010._srcStore=((__fsL102010.src||S).store);
}
function __fsc102014(__fsL102010){
if(__fsL102010._srcStore&&__fsL102010._srcStore.phone&&__fsL102010.data.store)__fsL102010.data.store.phone=__fsL102010._srcStore.phone;
__fsL102010._srcAccts=({});
((__fsL102010.src||S).storeAccounts||[]).forEach(function(a){if(a.id)__fsL102010._srcAccts[a.id]=a});
(__fsL102010.data.storeAccounts||[]).forEach(function(a){
  delete a.cloudLicense;delete a.cloudLicState;delete a.cloudLicCheckedAt;delete a.license;
  var sa=__fsL102010._srcAccts[a.id];
  if(sa){if(sa.account)a.account=sa.account;
   if(sa.merchantId)a.merchantId=sa.merchantId}});
return {__r:1,v:(__fsL102010.data)};
}
function backupDataNoMembers(src){var __fsL102010={__this:this,__args:arguments};__fsL102010.src=src;var __hs=[__fsc102011,__fsc102012,__fsc102013,__fsc102014];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102010);if(__o&&__o.__r)return __o.v}}
/* JSON 备份含图片: dscj-img:// 外置图读成 dataURL 嵌入 images 表, 换电脑导入回填;
   本机没有的图片记 missingImages, 导出时明确提示, 不假装完整 */
function _collectImgRefs(o,out){
 if(typeof o==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(o);
  if(m)out[m[1]]=1;return out}
 if(Array.isArray(o)){o.forEach(function(x){_collectImgRefs(x,out)});return out}
 if(o&&typeof o==="object")Object.keys(o).forEach(function(k){_collectImgRefs(o[k],out)});
 return out}
function __fsc102016(__fsL102015){
__fsL102015.n=(0);
if(!__fsL102015.data||!__fsL102015.images||typeof __fsL102015.images!=="object")return {__r:1,v:(0)};
}
function __fsc102017(__fsL102015){
(function walk(o){
  if(Array.isArray(o)){for(__fsL102015.i=(0);__fsL102015.i<o.length;__fsL102015.i++){
    if(typeof o[__fsL102015.i]==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(o[__fsL102015.i]);
     if(m&&typeof __fsL102015.images[m[1]]==="string"&&/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(__fsL102015.images[m[1]])){o[__fsL102015.i]=__fsL102015.images[m[1]];__fsL102015.n++}}
    else walk(o[__fsL102015.i])}return}
  if(o&&typeof o==="object")Object.keys(o).forEach(function(k){
   var v=o[k];
   if(typeof v==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(v);
    if(m&&typeof __fsL102015.images[m[1]]==="string"&&/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(__fsL102015.images[m[1]])){o[k]=__fsL102015.images[m[1]];__fsL102015.n++}}
   else walk(v)})})(__fsL102015.data);
return {__r:1,v:(__fsL102015.n)};
}
function _applyBackupImages(data,images){var __fsL102015={__this:this,__args:arguments};__fsL102015.data=data;__fsL102015.images=images;var __hs=[__fsc102016,__fsc102017];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102015);if(__o&&__o.__r)return __o.v}}
/* T800 JSON 备份校验和: SHA-256 覆盖除 checksum 外全部字段(店名/账单/图片都在内),
   篡改或损坏导入时对不上直接拒绝。无密钥校验和防篡改改动与损坏, 不防懂格式的人重算。 */
function backupChecksumOf(payload){
 var c={};Object.keys(payload).forEach(function(k){if(k!=="checksum")c[k]=payload[k]});
 return pwHex(pwSha256(pwUtf8(JSON.stringify(c))))}
function backupChecksumState(parsed){
 if(!parsed||!parsed.backupType)return "none";
 if(!parsed.checksum)return "missing";
 return backupChecksumOf(parsed)===String(parsed.checksum).toLowerCase()?"ok":"bad"}
function backupPayload(type){
 var data=backupDataNoMembers();
 var refs=_collectImgRefs(data,{}),images={},missing=0;
 Object.keys(refs).forEach(function(name){
  var d=null;
  try{if(window.dscjDb&&window.dscjDb.imageData)d=window.dscjDb.imageData(name)}catch(e){}
  if(d)images[name]=d;else missing++});
 window._lastBackupMissingImages=missing;
 var _bp={backupType:type,app:"点石成金",store:S.store.name,version:APP_VERSION,
  exportedAt:new Date().toLocaleString("zh-CN",{hour12:false}),includesMembers:false,
  includesImages:true,imageCount:Object.keys(images).length,missingImages:missing,
  images:images,
  note:BACKUP_NO_MEMBER_NOTE,data:data};
 _bp.checksumAlgo="sha256";_bp.checksum=backupChecksumOf(_bp);
 return _bp}
/* 导入备份：剥掉文件里的会员（旧备份带了也不恢复），本机会员原样保留 */
function __fsc102019(__fsL102018){
return {__r:1,v:(false)};
}
function __fsc102023(__fsL102018){
if(!__fsL102018.o||typeof __fsL102018.o!=="object")return {__r:1,v:undefined};
if(Array.isArray(__fsL102018.o)){__fsL102018.o.forEach(sanitizeImport);return {__r:1,v:undefined};}
}
function __fsc102024(__fsL102018){
Object.keys(__fsL102018.o).forEach(function(k){
    if(k==="__proto__"||k==="constructor"||k==="prototype"){delete __fsL102018.o[k];return}
    var v=__fsL102018.o[k];
    if(/^(price|member|qty|cost|balance|points|amount|paid|total|deposit|warn|seats|people)$/.test(k)
      &&typeof v==="string")__fsL102018.o[k]=parseFloat(v)||0;
    else if(k==="status"&&typeof v==="string"
      &&!/^[A-Za-z0-9_\-\u4e00-\u9fa5]+$/.test(v))__fsL102018.o[k]="free";
    else if(k==="shape"&&typeof v==="string")__fsL102018.o[k]=v.slice(0,4).replace(/[<>"']/g,"");
    else if(k==="id"&&typeof v==="string")__fsL102018.o[k]=v.replace(/[^A-Za-z0-9_\-]/g,"_");
    else if(/color/i.test(k)&&typeof v==="string"&&!/^#[0-9a-fA-F]{3,8}$/.test(v))__fsL102018.o[k]="#a97c3f";
    else if(typeof v==="string"&&/^data:image\//i.test(v)&&!/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(v))__fsL102018.o[k]=""; /* T682 SVG/非法base64清掉 */
    else if(/(avatar|logo|qr|image|img|photo|pic|bgImage|serviceQr)$/i.test(k)&&typeof v==="string"&&v&&!/^(data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+|dscj-img:\/\/[a-f0-9]{64}\.(png|jpeg|gif|webp))$/i.test(v))__fsL102018.o[k]=""; /* T682 外链图不保留 */
    else if(typeof v==="object")sanitizeImport(v)})
}
function __fsd102022(Lup,__this,__args,o){var __fsL102018={__up:Lup,__this:__this,__args:__args};__fsL102018.o=o;var __hs=[__fsc102023,__fsc102024];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102018);if(__o&&__o.__r)return __o.v}}
function __fsp102021(__fsL102018){return (function sanitizeImport(o){return __fsd102022(__fsL102018,this,arguments,o)})}
function __fsc102025(__fsL102018){
window._lastImportError="";
__fsL102018._ck=(backupChecksumState(__fsL102018.parsed));
if(__fsL102018._ck==="bad"){window._lastImportError="checksum";
  return {__r:1,v:(false)};}
if(__fsL102018._ck==="missing"&&!__fsL102018.parsed._noChecksumConfirmed){
  window._lastImportError="no_checksum";return {__r:1,v:(false)};}
__fsL102018._fp=(__fsL102018.parsed.checksum?String(__fsL102018.parsed.checksum).toLowerCase()
  :pwHex(pwSha256(pwUtf8(JSON.stringify(__fsL102018.parsed.data||__fsL102018.parsed)))));
__fsL102018._fps=([]);
try{__fsL102018._fps=JSON.parse(localStorage.getItem("dscj_imported_fps")||"[]")}catch(e){}
if(Array.isArray(S._importedBackupFps))__fsL102018._fps=__fsL102018._fps.concat(S._importedBackupFps);
if(__fsL102018._fps.indexOf(__fsL102018._fp)>=0&&!__fsL102018.parsed._dupConfirmed){
  window._lastImportError="duplicate";
  __fsL102018._go=(false);
  try{__fsL102018._go=confirm("这份备份之前已经导入过，再次导入会覆盖导入之后的新数据。仍要再次导入吗？")}catch(e){}
  if(!__fsL102018._go)return {__r:1,v:(false)};}
window._pendingImportFp=__fsL102018._fp;
}
function __fsc102026(__fsL102018){
__fsL102018.data=(__fsL102018.parsed&&__fsL102018.parsed.data&&__fsL102018.parsed.backupType?__fsL102018.parsed.data:__fsL102018.parsed);
}
function __fsc102027(__fsL102018){
if(!__fsL102018.data||!__fsL102018.data.store||typeof __fsL102018.data.store!=="object"
  ||!Array.isArray(__fsL102018.data.tables)||!Array.isArray(__fsL102018.data.dishes)
  ||(__fsL102018.data.bills&&!Array.isArray(__fsL102018.data.bills))
  ||(__fsL102018.data.settings&&typeof __fsL102018.data.settings!=="object")
  ||(__fsL102018.data.theme&&typeof __fsL102018.data.theme!=="object")
  ||(__fsL102018.data.storeAccounts&&!Array.isArray(__fsL102018.data.storeAccounts))){var __fso102020=__fsc102019(__fsL102018);if(__fso102020&&(__fso102020.__r||__fso102020.__b||__fso102020.__c))return __fso102020;}
}
function __fsc102028(__fsL102018){
try{localStorage.setItem("pcpos_preimport_snapshot",
  JSON.stringify({at:Date.now(),data:S}))}catch(e){}
__fsL102018.keepMembers=(S.members||[]);__fsL102018.keepLedger=(S.memberLedger||[]);__fsL102018.keepLedgerArchive=(S.memberLedgerArchive||[]);__fsL102018.keepCust=(S.custFiles||[]);
__fsL102018.keepSeq=(S.seq?JSON.parse(JSON.stringify(S.seq)):null);
__fsL102018.keepRev=(Math.max(_lastRev||0,(S&&S._rev)||0));
__fsL102018.keepFormal=(!!S.formalBiz);__fsL102018.keepFormalAt=(S.formalBizAt||"");__fsL102018.keepAudit=(Array.isArray(S.dangerAudit)?S.dangerAudit.slice():[]);__fsL102018.keepDangerAuth=(S.dangerAuth?JSON.parse(JSON.stringify(S.dangerAuth)):null);
__fsL102018.keepAuth=({sec:S.sec?JSON.parse(JSON.stringify(S.sec)):null,
  staffRoles:S.staffRoles?JSON.parse(JSON.stringify(S.staffRoles)):null,
  bossAI:S.bossAI?JSON.parse(JSON.stringify(S.bossAI)):null,
  reservePay:S.reservePay?JSON.parse(JSON.stringify(S.reservePay)):null,
  expiryCfg:S.expiryCfg?JSON.parse(JSON.stringify(S.expiryCfg)):null,
  storeAccounts:(S.storeAccounts||[]).map(function(a){return{id:a.id,
   merchantId:a.merchantId,account:a.account,expire:a.expire,status:a.status,
   licRequired:a.licRequired,cloudLicRequired:a.cloudLicRequired,
   license:a.license,cloudLicense:a.cloudLicense,
   disabledModules:a.disabledModules}})});
__fsL102018.keepHashes=({});
(S.storeAccounts||[]).forEach(function(a){
  if(a.passHash)__fsL102018.keepHashes[String(a.merchantId)+"|"+a.account]=a.passHash});
__fsL102018.data=backupDataNoMembers(__fsL102018.data);
}
function __fsc102029(__fsL102018){
__fsL102018._imgApplied=(_applyBackupImages(__fsL102018.data,__fsL102018.parsed&&__fsL102018.parsed.images));
window._lastImportImages=__fsL102018._imgApplied;
window._lastImportReport={membersKept:__fsL102018.keepMembers.length,membersRestored:0,
  ledgerKept:__fsL102018.keepLedger.length,imagesApplied:__fsL102018._imgApplied,
  imagesInBackup:__fsL102018.parsed&&__fsL102018.parsed.images?Object.keys(__fsL102018.parsed.images).length:0,
  missingImages:(__fsL102018.parsed&&__fsL102018.parsed.missingImages)||0,
  dishes:(__fsL102018.data.dishes||[]).length,tables:(__fsL102018.data.tables||[]).length,
  bills:(__fsL102018.data.bills||[]).length,checksum:__fsL102018._ck};
(__fsL102018.data.dishes||[]).forEach(function(d){
  if(d.member==null&&d.memberPrice!=null)d.member=d.memberPrice;
  delete d.memberPrice});
void(__fsp102021(__fsL102018)((__fsL102018.data)));
if(__fsL102018.data.backupMail)__fsL102018.data.backupMail.enabled=false;
if(__fsL102018.data.payCfg)__fsL102018.data.payCfg.enabled=false;
S=repairState(__fsL102018.data);
S.members=__fsL102018.keepMembers;
S.memberLedger=__fsL102018.keepLedger;
S.memberLedgerArchive=__fsL102018.keepLedgerArchive;
S.custFiles=__fsL102018.keepCust;
S.afterFullReset=false;
}
function __fsc102030(__fsL102018){
try{__fsL102018._allFps=([]);try{__fsL102018._allFps=JSON.parse(localStorage.getItem("dscj_imported_fps")||"[]")}catch(e){}
  if(window._pendingImportFp&&__fsL102018._allFps.indexOf(window._pendingImportFp)<0)
   __fsL102018._allFps.push(window._pendingImportFp);
  __fsL102018._allFps=__fsL102018._allFps.slice(-20);
  localStorage.setItem("dscj_imported_fps",JSON.stringify(__fsL102018._allFps));
  S._importedBackupFps=__fsL102018._allFps}catch(e){}
if(__fsL102018.keepFormal){S.formalBiz=true;S.formalBizAt=__fsL102018.keepFormalAt}
S.dangerAudit=__fsL102018.keepAudit;
if(__fsL102018.keepAuth.sec)S.sec=__fsL102018.keepAuth.sec;
if(__fsL102018.keepAuth.staffRoles)S.staffRoles=__fsL102018.keepAuth.staffRoles;
if(__fsL102018.keepAuth.bossAI)S.bossAI=__fsL102018.keepAuth.bossAI;
if(__fsL102018.keepAuth.reservePay)S.reservePay=__fsL102018.keepAuth.reservePay;
if(__fsL102018.keepAuth.expiryCfg)S.expiryCfg=__fsL102018.keepAuth.expiryCfg;
}
function __fsc102031(__fsL102018){
(S.storeAccounts||[]).forEach(function(a){
  var ka=__fsL102018.keepAuth.storeAccounts.filter(function(x){
   return x.id===a.id||String(x.merchantId)===String(a.merchantId)})[0];
  if(ka){a.expire=ka.expire;a.status=ka.status;a.licRequired=ka.licRequired;
   a.cloudLicRequired=ka.cloudLicRequired;a.license=ka.license;
   a.cloudLicense=ka.cloudLicense;a.disabledModules=ka.disabledModules}});
if(__fsL102018.keepDangerAuth)S.dangerAuth=__fsL102018.keepDangerAuth;
(S.storeAccounts||[]).forEach(function(a){
  var kh=__fsL102018.keepHashes[String(a.merchantId)+"|"+a.account];
  if(kh&&!a.passHash)a.passHash=kh});
_raiseSeq(S,__fsL102018.keepSeq);
_seqHighWaterSave();
try{_forceSaveOnce=true;_lastRev=Math.max(__fsL102018.keepRev,S._rev||0)}catch(e){}
if(S.settings){S.settings.serviceQr=safeQr(S.settings.serviceQr);
  S.settings.serviceLink=safeLink(S.settings.serviceLink)}
if(S.theme)S.theme.bgImage=safeQr(S.theme.bgImage);
return {__r:1,v:(true)};
}
function applyImportedBackup(parsed){var __fsL102018={__this:this,__args:arguments};__fsL102018.parsed=parsed;var __hs=[__fsc102025,__fsc102026,__fsc102027,__fsc102028,__fsc102029,__fsc102030,__fsc102031];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102018);if(__o&&__o.__r)return __o.v}}
/* ---------- 数据备份上传客户邮箱：定时发送，会员不备份，管理员开通 ---------- */
function ensureBackupMail(){
 if(!S.backupMail)S.backupMail={enabled:false,email:"",freq:"daily",time:"23:30",
  weekday:1,method:"draft",apiUrl:"",openedBy:"",openedAt:"",
  lastSent:"",lastStatus:""};
 return S.backupMail}
function backupMailPayload(){return backupPayload("email")}
function backupMailFileName(){
 var d=new Date(),pad=function(n){return (n<10?"0":"")+n};
 return S.store.name+"-数据备份-"+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())
  +"-"+pad(d.getHours())+pad(d.getMinutes())+".json"}
function sendBackupMail(manual){
 var bm=ensureBackupMail();
 if(!bm.enabled){toast("邮箱备份未开通，先点「管理员开通」");return}
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(bm.email||"")){
  toast("先填客户邮箱并保存");return}
 var text=JSON.stringify(backupMailPayload(),null,2),fname=backupMailFileName();
 var subject=S.store.name+" 数据备份 "+localToday();
 function done(status){
  bm.lastSent=localToday()+" "+nowT();bm.lastStatus=status;
  log("邮箱备份",status+" → "+bm.email);save();
  if(view==="system")render();toast(status)}
 if(window.PCPosNative&&typeof window.PCPosNative.sendMail==="function"){
  try{window.PCPosNative.sendMail({to:bm.email,subject:subject,
   filename:fname,content:text});
   done("备份已发送到客户邮箱");return}catch(e){}}
 if(bm.method==="api"&&/^https:\/\//.test(bm.apiUrl||"")){
  toast("正在发送备份到 "+bm.email+"…");
  fetch(bm.apiUrl,{method:"POST",headers:{"Content-Type":"application/json"},
   body:JSON.stringify({to:bm.email,subject:subject,filename:fname,
    contentBase64:btoa(unescape(encodeURIComponent(text)))})})
   .then(function(r){if(!r.ok)throw new Error(r.status);
    done("备份已发送到客户邮箱")})
   .catch(function(){
    download(fname,text,"application/json");
    done("邮件接口发送失败，备份文件已下载到本机")});
  return}
 download(fname,text,"application/json");
 var body=S.store.name+" 数据备份（"+localToday()+"），备份文件 "+fname
  +" 已下载，请添加为附件发送。本备份不含会员数据。";
 setTimeout(function(){var a=document.createElement("a");
  a.href="mailto:"+encodeURIComponent(bm.email)
   +"?subject="+encodeURIComponent(subject)
   +"&body="+encodeURIComponent(body);
  document.body.appendChild(a);a.click();a.remove()},400);
 done(manual?"备份已生成，正在打开客户邮箱发送":"定时备份已生成，正在打开客户邮箱发送")}
function backupMailDue(){
 var bm=ensureBackupMail();
 if(!bm.enabled||!bm.email)return false;
 var now=new Date(),hm=(bm.time||"23:30").split(":");
 var dueAt=new Date(now.getFullYear(),now.getMonth(),now.getDate(),
  parseInt(hm[0],10)||23,parseInt(hm[1],10)||0);
 if(now<dueAt)return false;
 if(bm.freq==="weekly"&&now.getDay()!==(bm.weekday==null?1:bm.weekday))return false;
 if(bm.freq==="monthly"&&now.getDate()!==1)return false;
 return String(bm.lastSent||"").slice(0,10)!==localToday()}
/* ---------- 动态清理无用数据：日志缓存过期临时自动清理，账单会员不删 ---------- */
function ensureCleanup(){
 if(!S.cleanup)S.cleanup={enabled:true,keepDays:30,lastRun:"",lastCount:0};
 return S.cleanup}
function cleanDateOf(x){
 var v=x&&(x.t||x.time||x.date||x.at||x.createdAt||x.ts||x.day);
 if(!v)return null;
 var d=new Date(String(v).replace(/-/g,"/"));
 return isNaN(d.getTime())?null:d}
function __fsc102037(__fsL102036){
__fsL102036.cleanArr=function cleanArr(arr,onlyIf){
  if(!Array.isArray(arr))return arr;
  var before=arr.length;
  var kept=arr.filter(function(x){
   if(onlyIf&&!onlyIf(x))return true;
   var d=cleanDateOf(x);
   return !d||d>=__fsL102036.cutoff});
  __fsL102036.removed+=before-kept.length;
  return kept};
}
function __fsc102038(__fsL102036){
__fsL102036.cu=(ensureCleanup());
if(!__fsL102036.cu.enabled&&!__fsL102036.manual)return {__r:1,v:(0)};
__fsL102036.keepDays=(Math.max(1,parseInt(__fsL102036.cu.keepDays,10)||30));
__fsL102036.cutoff=(new Date(Date.now()-__fsL102036.keepDays*86400000));
__fsL102036.removed=(0);
(function(){var _before=(S.logs||[]).length;
  var _expired=(S.logs||[]).filter(function(x){
   var d=cleanDateOf(x);return d&&d<__fsL102036.cutoff});
  if(_expired.length){S.logs=S.logs.filter(function(x){
    return _expired.indexOf(x)<0});
   if(!Array.isArray(S.logsArchive))S.logsArchive=[];
   _expired.slice().reverse().forEach(function(x){
    if(!x.id||!S.logsArchive.some(function(y){return y.id===x.id}))
     S.logsArchive.push(x)})}
  archiveOverflow("logs","logsArchive",500);
  __fsL102036.removed+=_before-(S.logs||[]).length})();
S.accountOps=__fsL102036.cleanArr(S.accountOps||[]);
}
function __fsc102039(__fsL102036){
if(S.wechat)S.wechat.pushLog=__fsL102036.cleanArr(S.wechat.pushLog||[]);
S.printQueue=__fsL102036.cleanArr(S.printQueue||[],function(j){
  return j.status!=="queued"});
S.printFaults=__fsL102036.cleanArr(S.printFaults||[]);
S.printRecords=__fsL102036.cleanArr(S.printRecords||[]);
S.callLogs=__fsL102036.cleanArr(S.callLogs||[]);
S.smsQueue=__fsL102036.cleanArr(S.smsQueue||[],function(m){
  return m.status==="待发送"||m.status==="pending"});
S.inviteLogs=__fsL102036.cleanArr(S.inviteLogs||[]);
S.groupBuyLog=__fsL102036.cleanArr(S.groupBuyLog||[]);
S.reclaimLogs=__fsL102036.cleanArr(S.reclaimLogs||[]);
S.cameraAlarms=__fsL102036.cleanArr(S.cameraAlarms||[]);
}
function __fsc102040(__fsL102036){
S.cameraRecords=__fsL102036.cleanArr(S.cameraRecords||[]);
S.cameraSnaps=__fsL102036.cleanArr(S.cameraSnaps||[]);
S.waitCall=__fsL102036.cleanArr(S.waitCall||[],function(q){
  return q.status!=="waiting"&&q.status!=="called"});
S.queue=__fsL102036.cleanArr(S.queue||[],function(q){
  return q.status!=="waiting"&&q.status!=="called"&&q.status!=="排队中"});
S.reservations=__fsL102036.cleanArr(S.reservations||[],function(r){
  return r.status!=="待到店"});
try{__fsL102036._msKeep=(sessionStorage.getItem("dscj_merchant_session"));sessionStorage.clear();if(__fsL102036._msKeep)sessionStorage.setItem("dscj_merchant_session",__fsL102036._msKeep)}catch(e){}
if(typeof calcHist!=="undefined")calcHist=[];
if(typeof shotUrl!=="undefined")shotUrl="";
}
function __fsc102041(__fsL102036){
if(window.caches&&caches.keys)
  caches.keys().then(function(keys){
   keys.forEach(function(k){caches.delete(k)})}).catch(function(){});
__fsL102036.cu.lastRun=localToday()+" "+nowT();
__fsL102036.cu.lastCount=__fsL102036.removed;
log("动态清理","清理过期日志缓存临时数据 "+__fsL102036.removed+" 条，保留 "+__fsL102036.keepDays
  +" 天，账单会员未删");
save();
if(__fsL102036.manual){render();toast("已清理 "+__fsL102036.removed+" 条过期日志缓存临时数据，账单会员没动")}
return {__r:1,v:(__fsL102036.removed)};
}
function runCleanup(manual){var __fsL102036={__this:this,__args:arguments};__fsL102036.manual=manual;var __hs=[__fsc102037,__fsc102038,__fsc102039,__fsc102040,__fsc102041];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102036);if(__o&&__o.__r)return __o.v}}
function checkCleanupSchedule(){
 var cu=ensureCleanup();
 if(cu.enabled&&String(cu.lastRun||"").slice(0,10)!==localToday())
  runCleanup(false)}
function checkBackupMailSchedule(){
 if(backupMailDue())sendBackupMail(false)}
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&langMenuOpen){langMenuOpen=false;renderLangBar()}
 if((e.key==="Enter"||e.key===" ")&&e.target.classList
  &&e.target.classList.contains("fold-head")){
  e.preventDefault();e.target.click()}});
