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
