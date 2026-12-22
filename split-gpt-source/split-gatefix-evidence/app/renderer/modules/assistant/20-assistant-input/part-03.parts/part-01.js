/* split-deep2: modules/assistant/20-assistant-input.js 第1567-2260行 (part 3/3), 须按 loader 顺序加载, 函数体逐字未改 */
function applyNote(it,kind){
 var parts=noteParts(it);
 var chips=$$("#modalBox .note-chip.on").map(function(c){return c.getAttribute("data-n")});
 var words;
 if(kind==="taste"){
  var ttxt=(($("#taste-new")||{}).value||"").trim().replace(/\s+/g,"");
  if(ttxt){
   S.settings.customTastes=S.settings.customTastes||[];
   if(S.settings.customTastes.indexOf(ttxt)<0)S.settings.customTastes.push(ttxt);
   if(chips.indexOf(ttxt)<0)chips.push(ttxt)}
  words=chips.concat(parts.method,parts.custom)}
 else{
  var txt=($("#note-text")||{}).value||"";
  words=parts.taste.concat(chips,txt.trim()?txt.trim().split(/\s+/):[])}
 it.note=words.filter(function(w,i){return words.indexOf(w)===i}).join(" ");
 var _dish=typeof dishById==="function"?dishById(it.dishId):null;
 var _fee=_dish&&_dish.addonFee>0?_dish.addonFee:(S.store.mode==="奶茶"?modeCfg().teaAddon:0);
 var _ws=it.note.split(/\s+/).filter(Boolean);
 var _paid={"加一份浓缩":5,"燕麦奶":3,"豆奶":3,"加奶油":3,"加焦糖糖浆":2,"加香草糖浆":2,"加珍珠":3};
 var _n=_ws.filter(function(w){return w.indexOf("加")===0&&w!=="加急"&&w!=="加辣"&&w!=="加一份浓缩"}).length;
 var _newAddon=S.store.mode==="咖啡"
  ?_ws.reduce(function(a,w){return a+(_paid[w]||0)},0)
  :Math.round(_n*_fee*100)/100,_oldAddon=it._addonInPrice||0;
 var _newCup=/超大杯/.test(it.note)?6:/(^|\s)大杯(\s|$)/.test(it.note)
  ?(S.store.mode==="咖啡"?3:modeCfg().teaLarge):0;
 var _oldCup=it._cupInPrice||0;
 if(_newAddon!==_oldAddon||_newCup!==_oldCup){
  it.price=Math.round((it.price+_newAddon-_oldAddon+_newCup-_oldCup)*100)/100;
  it._addonInPrice=_newAddon;it._cupInPrice=_newCup}}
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
function voiceStart(){
 if(voiceRec){voiceStop();voiceSetStatus("已停止",false);return}
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){voiceSetStatus("不支持语音识别，打字也能点",false);
  var inp=document.getElementById("voice-text");if(inp)inp.focus();return}
 if(!window.isSecureContext){voiceSetStatus("麦克风不可用，打字也能点",false);return}
 voiceHeardFinal=false;
 var rec=new SR();voiceRec=rec;
 rec.lang=(S.settings.voice&&S.settings.voice.lang)||"zh-CN";
 rec.interimResults=true;rec.continuous=true;rec.maxAlternatives=1;
 var doneIdx=0;
 voiceSetStatus("正在打开麦克风",true);
 rec.onstart=function(){voiceSetStatus("正在听，说菜名数量口味",true)};
 rec.onresult=function(e){
  var interim="";
  for(var i=e.resultIndex;i<e.results.length;i++){
   if(e.results[i].isFinal){
    if(i<doneIdx)continue;doneIdx=i+1;
    var text=e.results[i][0].transcript.trim();
    if(!text)continue;
    voiceHeardFinal=true;
    var heard=document.getElementById("voiceHeard");if(heard)heard.textContent=text;
    var inp2=document.getElementById("voice-text");if(inp2)inp2.value=text;
    voiceHandleText(text);
   }else interim+=e.results[i][0].transcript}
  if(interim){
   var h2=document.getElementById("voiceHeard");if(h2)h2.textContent=interim}};
 rec.onerror=function(e){
  var msgs={"not-allowed":"麦克风未授权，打字也能点",
   "service-not-allowed":"语音识别不可用，打字也能点",
   "no-speech":"未听到声音",
   "audio-capture":"未找到麦克风",
   "network":"语音识别未连接，打字也能点",
   "language-not-supported":"不支持语音识别，打字也能点"};
  if(e.error!=="aborted")voiceSetStatus(msgs[e.error]||"语音识别出错 "+e.error,false)};
 rec.onend=function(){
  if(voiceRec===rec)voiceRec=null;
  clearTimeout(voiceTimer);
  var s=document.getElementById("voiceStatus");
  if(s&&/正在听|正在打开/.test(s.textContent)&&!voiceHeardFinal)
   voiceSetStatus("未听到声音，点麦克风再说",false);
  else voiceSetStatus(s?s.textContent:"",false)};
 try{rec.start()}catch(e){voiceRec=null;
  voiceSetStatus("语音启动失败，打字也能点",false);return}
 clearTimeout(voiceTimer);
 voiceTimer=setTimeout(function(){
  if(voiceRec&&!voiceHeardFinal)voiceSetStatus("正在听，说菜名数量口味",true)},9000)}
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
function parseVoice(text,ctx){
 text=voiceNormalize(text);
 var added=[],removed=[];
 voiceBlocked=[];voiceSuggest=[];
 /* 删菜指令：不要X了/删掉X/取消X（X是菜名，不是忌口） */
 var delM=text.match(/(?:删掉|删除|取消|不要|去掉)\s*([^\s]+?)(?:了|$)/);
 var dishesByLen=S.dishes.slice().sort(function(a,b){return b.name.length-a.name.length});
 if(delM&&voiceDraft.length){
  var target=dishesByLen.filter(function(d){return delM[1].indexOf(d.name)>=0})[0];
  if(target){
   var before=voiceDraft.length;
   voiceDraft=voiceDraft.filter(function(i){return i.dishId!==target.id});
   if(voiceDraft.length<before){removed.push(target.name);
    return{added:added,soldout:[],removed:removed}}}}
 /* 全局口味：都不要香菜/全部少辣 */
 var globalNotes=[];
 var gIdx=text.search(/都|全部|全都/);
 if(gIdx>=0)globalNotes=voiceNotesIn(text.slice(gIdx),[]);
 /* 找全部菜名出现位置（同名可多次，长名优先不重叠） */
 var hits=[],used=[];
 dishesByLen.forEach(function(d){
  var from=0;
  while(true){
   var idx=text.indexOf(d.name,from);
   if(idx<0)break;
   from=idx+d.name.length;
   var overlap=used.some(function(u){return idx<u[1]&&idx+d.name.length>u[0]});
   if(overlap)continue;
   used.push([idx,idx+d.name.length]);
   hits.push({d:d,idx:idx,end:idx+d.name.length})}});
 hits.sort(function(a,b){return a.idx-b.idx});
 hits.forEach(function(h,hi){
  var d=h.d;
  if(d.soldout){voiceBlocked.push(d.name+" 已沽清");return}
  if(!dishMarketState(d,ctxMarketTable(ctx)).ok){
   voiceBlocked.push(d.name+" 不在可点市别");return}
  var prevEnd=hi>0?hits[hi-1].end:0;
  var nextIdx=hi<hits.length-1?hits[hi+1].idx:text.length;
  var before=text.slice(prevEnd,h.idx);
  var after=text.slice(h.end,nextIdx);
  /* 数量：菜名前「两份」或菜名后「两份/x2」 */
  var qty=1,qm;
  qm=after.match(/^\s*(?:x|×|\*)\s*([0-9]+)/i)
   ||after.match(/^\s*([0-9]+|[一二两三四五六七八九十]+)\s*(份|个|碗|盘|瓶|杯|串|只|条)/)
   ||before.match(/([0-9]+|[一二两三四五六七八九十]+)\s*(份|个|碗|盘|瓶|杯|串|只|条)?\s*(?:的)?\s*$/);
  if(qm)qty=Math.min(999,Math.max(1,cnNumVal(qm[1])));
  /* 规格：小份/中份/大份（菜有规格价才用） */
  var spec=null,seg=before+" "+after;
  if(dishHasSpec(d)){
   var specMap=[["小份",d.specSmall],["中份",d.specMid],["大份",d.specLarge]];
   for(var si=0;si<specMap.length;si++){
    if(seg.indexOf(specMap[si][0])>=0&&specMap[si][1]>0){
     spec={label:specMap[si][0],price:specMap[si][1]};break}}}
  /* 口味只认本道菜前后紧挨的词，不串到下一道：菜名前只取最后一段 */
  var beforeNear=before.split(/再来|还有|另外|然后|加一|和/).pop();
  if(hi>0&&/([0-9]+|[一二两三四五六七八九十]+)\s*(份|个|碗|盘|瓶|杯|串|只|条)\s*$/.test(beforeNear))
   beforeNear=""; /* 数量词前的口味是上一道菜的，不串 */
  if(beforeNear.length>12)beforeNear=beforeNear.slice(-12);
  var notes=voiceNotesIn(beforeNear+" "+after,globalNotes);
  if(spec)notes=notes.filter(function(n){return n!==spec.label});
  var note=notes.join(" ");
  var price=spec?spec.price:dishPriceNow(d,ctxMarketTable(ctx)).price;
  var ex=voiceDraft.filter(function(i){
   return i.dishId===d.id&&i.note===note
    &&((i.spec&&i.spec.label)||"")===((spec&&spec.label)||"")})[0];
  if(ex)ex.qty=Math.min(999,ex.qty+qty);
  else voiceDraft.push({dishId:d.id,name:d.name,qty:qty,note:note,
   spec:spec,price:price});
  added.push(d.name+"x"+qty+(note?"（"+note+"）":""))});
 if(!hits.length){
  /* 没匹配：按共同字推荐相近菜名，点一下加入 */
  var chars=text.replace(/\s/g,"").split("");
  voiceSuggest=S.dishes.filter(function(d){return !d.soldout})
   .map(function(d){
    var score=0;
    d.name.split("").forEach(function(c){if(chars.indexOf(c)>=0)score++});
    return{name:d.name,score:score}})
   .filter(function(x){return x.score>=2})
   .sort(function(a,b){return b.score-a.score})
   .slice(0,6).map(function(x){return x.name})}
 return{added:added,soldout:voiceBlocked,removed:removed}}
function voiceHandleText(text){
 var t=String(text||"").trim();
 if(!t)return;
 if(/确认下单|就这些|下单吧|可以了下单/.test(t)&&voiceDraft.length){
  voiceConfirm(true);return}
 if(/^(取消|不要了|清空)$/.test(t)){
  voiceDraft=[];voiceBlocked=[];voiceSuggest=[];
  voiceRenderDraft();voiceSetStatus("已清空清单",!!voiceRec);return}
 voiceShowResult(parseVoice(t,voiceCtx))}
function voiceConfirm(send){
 if(!voiceDraft.length){toast("清单是空的，先说菜名");return}
 var ctx=voiceCtx;
 var order=ctx==="fast"?S.fastCart:ctx==="pre"?preItems()
  :(tableById(curTable)||{order:[]}).order;
 var names=[];
 voiceDraft.forEach(function(i){
  var d=S.dishes.filter(function(x){return x.id===i.dishId})[0];
  if(!d)return;
  addToOrder(order,d,i.qty,i.note,0,i.spec,ctxMarketTable(ctx));
  names.push(i.name+"x"+i.qty)});
 voiceDraft=[];voiceBlocked=[];voiceSuggest=[];
 voiceStop();closeModal();save();render();
 if(send&&ctx==="table"){
  var t=tableById(curTable);
  var news=t?t.order.filter(function(i){return i.status==="new"}):[];
  if(t&&news.length){
   news.forEach(function(i){i.status="sent"});
   opLog(t.waiter||"收银台（老板）",t.waiter?"服务员":"老板","点菜",t.name,
    news.reduce(function(a,i){return a+i.price*i.qty},0),
    "语音下单到后厨 "+news.map(function(i){return i.name+"x"+i.qty}).join("、"));
   var pj=printKitchenTickets(t,news);
   save();render();
   if(pj&&pj.skipped&&pj.reason==="tableware")toast("已送单（餐具不打后厨）");
   else if(pj&&pj.skipped)toast("已送单，但后厨自动打印已关闭，未出单，请到打印记录补打");
   else toast("已确认下单，后厨打印中"+(pj&&pj.printerName?"（"+pj.printerName+"）":""));
   try{speak("好的，已下单"+names.join("、"),true)}catch(e){}
   return}
  toast("已加入订单："+names.join("、"))}
 else{
  toast((ctx==="pre"?"已加入预点菜：":"已加入订单：")+names.join("、"));
  try{speak("好的，已加入"+names.join("、"),true)}catch(e){}}}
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
