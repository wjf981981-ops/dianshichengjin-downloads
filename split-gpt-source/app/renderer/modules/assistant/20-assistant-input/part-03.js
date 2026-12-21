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
function backupDataNoMembers(src){
 var data=JSON.parse(JSON.stringify(src||S));
 var secrets=[];
 (data.members||[]).forEach(function(m){
  if(m.phone)secrets.push(String(m.phone));
  if(m.cardNo)secrets.push(String(m.cardNo))});
 delete data.members;delete data.memberLedger;delete data.memberLedgerArchive;
 (data.dvrs||[]).forEach(function(d){delete d.pass});
 delete data.custFiles;delete data.custTasks;
 (data.dishes||[]).forEach(function(d){
  if(d.member!=null){d.memberPrice=d.member;delete d.member}});
 function stripMemberFields(o){
  if(!o||typeof o!=="object")return;
  ["memberId","memberName","memberPhone","memberCardNo","cardNo"]
   .forEach(function(k){delete o[k]})}
 (data.bills||[]).forEach(stripMemberFields);
 (data.tables||[]).forEach(function(t){stripMemberFields(t);delete t.member});
 (data.holds||[]).forEach(stripMemberFields);
 (data.reservations||[]).forEach(function(r){stripMemberFields(r);delete r.phone});
 (data.queue||[]).forEach(function(q){stripMemberFields(q);delete q.phone});
 if(data.smsQueue)data.smsQueue=[];
 function scrubText(v){
  if(typeof v!=="string")return v;
  var out=v.replace(/1[3-9]\d{9}/g,"***").replace(/HY\d{6,}/gi,"***")
   .replace(/(secret|token|password|passwd|api[_-]?key|密钥|密码|令牌)\s*[:=]?\s*[^\s,;，；]+/gi,"$1***")
   .replace(/\bsecret[-_\w]*/gi,"***").replace(/\b[0-9a-f]{40,}\b/gi,"***");
  secrets.forEach(function(s){if(s.length>=4)out=out.split(s).join("***")});
  return out}
 function scrubLogs(arr){
  if(!Array.isArray(arr))return;
  arr.forEach(function(x){
   if(!x||typeof x!=="object")return;
   ["act","detail","text","note","desc"].forEach(function(k){
    if(x[k])x[k]=scrubText(x[k])})})}
 scrubLogs(data.logs);scrubLogs(data.accountOps);
 if(data.security)scrubLogs(data.security.events);
 if(data.wechat)scrubLogs(data.wechat.pushLog);
 delete data.couponUseLog;delete data.couponVerifyLog;delete data.groupBuyLog;delete data.comm;
 (function scrubDeep(o){
  if(!o||typeof o!=="object")return;
  if(Array.isArray(o)){o.forEach(scrubDeep);return}
  Object.keys(o).forEach(function(k){
   if(/secret|token|passHash|password|managerCode|apiKey|^pass$|pinHash|unlockCode/i.test(k)){delete o[k];return}
   if(/^(phone|memberPhone|cardNo|memberCardNo|taxNo|invoiceEmail)$/.test(k)){delete o[k];return}
   if(typeof o[k]==="string")o[k]=scrubText(o[k]);else scrubDeep(o[k])})})(data);
 if(data.backupMail)data.backupMail.enabled=false;
 var _srcStore=(src||S).store;
 if(_srcStore&&_srcStore.phone&&data.store)data.store.phone=_srcStore.phone;
 var _srcAccts={};
 ((src||S).storeAccounts||[]).forEach(function(a){if(a.id)_srcAccts[a.id]=a});
 (data.storeAccounts||[]).forEach(function(a){
  delete a.cloudLicense;delete a.cloudLicState;delete a.cloudLicCheckedAt;delete a.license;
  var sa=_srcAccts[a.id];
  if(sa){if(sa.account)a.account=sa.account;
   if(sa.merchantId)a.merchantId=sa.merchantId}});
 return data}
/* JSON 备份含图片: dscj-img:// 外置图读成 dataURL 嵌入 images 表, 换电脑导入回填;
   本机没有的图片记 missingImages, 导出时明确提示, 不假装完整 */
function _collectImgRefs(o,out){
 if(typeof o==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(o);
  if(m)out[m[1]]=1;return out}
 if(Array.isArray(o)){o.forEach(function(x){_collectImgRefs(x,out)});return out}
 if(o&&typeof o==="object")Object.keys(o).forEach(function(k){_collectImgRefs(o[k],out)});
 return out}
function _applyBackupImages(data,images){
 var n=0;if(!data||!images||typeof images!=="object")return 0;
 (function walk(o){
  if(Array.isArray(o)){for(var i=0;i<o.length;i++){
    if(typeof o[i]==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(o[i]);
     if(m&&typeof images[m[1]]==="string"&&/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(images[m[1]])){o[i]=images[m[1]];n++}}
    else walk(o[i])}return}
  if(o&&typeof o==="object")Object.keys(o).forEach(function(k){
   var v=o[k];
   if(typeof v==="string"){var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(v);
    if(m&&typeof images[m[1]]==="string"&&/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(images[m[1]])){o[k]=images[m[1]];n++}}
   else walk(v)})})(data);
 return n}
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
function applyImportedBackup(parsed){
 window._lastImportError="";
 var _ck=backupChecksumState(parsed);
 if(_ck==="bad"){window._lastImportError="checksum";
  return false} /* T800 校验和对不上: 篡改/损坏, 拒绝导入, 本机数据不动 */
 if(_ck==="missing"&&!parsed._noChecksumConfirmed){
  window._lastImportError="no_checksum";return false} /* 旧备份无校验和须商家确认风险 */
 /* T685 重复导入识别: 同一份备份(checksum/内容指纹)导过再导先明确提示确认,
    不静默覆盖导入后产生的新数据; 指纹存 localStorage+S 双份 */
 var _fp=parsed.checksum?String(parsed.checksum).toLowerCase()
  :pwHex(pwSha256(pwUtf8(JSON.stringify(parsed.data||parsed))));
 var _fps=[];try{_fps=JSON.parse(localStorage.getItem("dscj_imported_fps")||"[]")}catch(e){}
 if(Array.isArray(S._importedBackupFps))_fps=_fps.concat(S._importedBackupFps);
 if(_fps.indexOf(_fp)>=0&&!parsed._dupConfirmed){
  window._lastImportError="duplicate";
  var _go=false;
  try{_go=confirm("这份备份之前已经导入过，再次导入会覆盖导入之后的新数据。仍要再次导入吗？")}catch(e){}
  if(!_go)return false}
 window._pendingImportFp=_fp;
 var data=parsed&&parsed.data&&parsed.backupType?parsed.data:parsed;
 if(!data||!data.store||typeof data.store!=="object"
  ||!Array.isArray(data.tables)||!Array.isArray(data.dishes)
  ||(data.bills&&!Array.isArray(data.bills))
  ||(data.settings&&typeof data.settings!=="object")
  ||(data.theme&&typeof data.theme!=="object")
  ||(data.storeAccounts&&!Array.isArray(data.storeAccounts)))
  return false;
 try{localStorage.setItem("pcpos_preimport_snapshot",
  JSON.stringify({at:Date.now(),data:S}))}catch(e){}
 var keepMembers=S.members||[],keepLedger=S.memberLedger||[],
  keepLedgerArchive=S.memberLedgerArchive||[],
  keepCust=S.custFiles||[];
 var keepSeq=S.seq?JSON.parse(JSON.stringify(S.seq)):null;
 var keepRev=Math.max(_lastRev||0,(S&&S._rev)||0);
 var keepFormal=!!S.formalBiz,keepFormalAt=S.formalBizAt||"",
  keepAudit=Array.isArray(S.dangerAudit)?S.dangerAudit.slice():[],
  keepDangerAuth=S.dangerAuth?JSON.parse(JSON.stringify(S.dangerAuth)):null;
 var keepAuth={sec:S.sec?JSON.parse(JSON.stringify(S.sec)):null,
  staffRoles:S.staffRoles?JSON.parse(JSON.stringify(S.staffRoles)):null,
  bossAI:S.bossAI?JSON.parse(JSON.stringify(S.bossAI)):null,
  reservePay:S.reservePay?JSON.parse(JSON.stringify(S.reservePay)):null,
  expiryCfg:S.expiryCfg?JSON.parse(JSON.stringify(S.expiryCfg)):null,
  storeAccounts:(S.storeAccounts||[]).map(function(a){return{id:a.id,
   merchantId:a.merchantId,account:a.account,expire:a.expire,status:a.status,
   licRequired:a.licRequired,cloudLicRequired:a.cloudLicRequired,
   license:a.license,cloudLicense:a.cloudLicense,
   disabledModules:a.disabledModules}})};
 var keepHashes={};
 (S.storeAccounts||[]).forEach(function(a){
  if(a.passHash)keepHashes[String(a.merchantId)+"|"+a.account]=a.passHash});
 data=backupDataNoMembers(data);
 /* 备份里带的图片回填 dataURL(落库时自动外置); 没带图的旧备份保留 dscj-img 引用,
    本机图片目录里有的照常显示, 导入不清本地图片 */
 var _imgApplied=_applyBackupImages(data,parsed&&parsed.images);
 window._lastImportImages=_imgApplied;
 /* T803 恢复对账说明: 会员按规则不进备份, 明确报本机保留数与图片缺失数 */
 window._lastImportReport={membersKept:keepMembers.length,membersRestored:0,
  ledgerKept:keepLedger.length,imagesApplied:_imgApplied,
  imagesInBackup:parsed&&parsed.images?Object.keys(parsed.images).length:0,
  missingImages:(parsed&&parsed.missingImages)||0,
  dishes:(data.dishes||[]).length,tables:(data.tables||[]).length,
  bills:(data.bills||[]).length,checksum:_ck};
 (data.dishes||[]).forEach(function(d){
  if(d.member==null&&d.memberPrice!=null)d.member=d.memberPrice;
  delete d.memberPrice});
 (function sanitizeImport(o){
   if(!o||typeof o!=="object")return;
   if(Array.isArray(o)){o.forEach(sanitizeImport);return}
   Object.keys(o).forEach(function(k){
    if(k==="__proto__"||k==="constructor"||k==="prototype"){delete o[k];return}
    var v=o[k];
    if(/^(price|member|qty|cost|balance|points|amount|paid|total|deposit|warn|seats|people)$/.test(k)
      &&typeof v==="string")o[k]=parseFloat(v)||0;
    else if(k==="status"&&typeof v==="string"
      &&!/^[A-Za-z0-9_\-\u4e00-\u9fa5]+$/.test(v))o[k]="free";
    else if(k==="shape"&&typeof v==="string")o[k]=v.slice(0,4).replace(/[<>"']/g,"");
    else if(k==="id"&&typeof v==="string")o[k]=v.replace(/[^A-Za-z0-9_\-]/g,"_");
    else if(/color/i.test(k)&&typeof v==="string"&&!/^#[0-9a-fA-F]{3,8}$/.test(v))o[k]="#a97c3f";
    else if(typeof v==="string"&&/^data:image\//i.test(v)&&!/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(v))o[k]=""; /* T682 SVG/非法base64清掉 */
    else if(/(avatar|logo|qr|image|img|photo|pic|bgImage|serviceQr)$/i.test(k)&&typeof v==="string"&&v&&!/^(data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+|dscj-img:\/\/[a-f0-9]{64}\.(png|jpeg|gif|webp))$/i.test(v))o[k]=""; /* T682 外链图不保留 */
    else if(typeof v==="object")sanitizeImport(v)})})(data);
 if(data.backupMail)data.backupMail.enabled=false;
 if(data.payCfg)data.payCfg.enabled=false;
 S=repairState(data);
 S.members=keepMembers;S.memberLedger=keepLedger;
 S.memberLedgerArchive=keepLedgerArchive;S.custFiles=keepCust;
 /* 导入旧备份不能带回恢复按钮、不能去掉正式标记、不能改本机审计和认证锁定 */
 S.afterFullReset=false;
 try{var _allFps=[];try{_allFps=JSON.parse(localStorage.getItem("dscj_imported_fps")||"[]")}catch(e){}
  if(window._pendingImportFp&&_allFps.indexOf(window._pendingImportFp)<0)
   _allFps.push(window._pendingImportFp);
  _allFps=_allFps.slice(-20);
  localStorage.setItem("dscj_imported_fps",JSON.stringify(_allFps));
  S._importedBackupFps=_allFps}catch(e){}
 if(keepFormal){S.formalBiz=true;S.formalBizAt=keepFormalAt}
 S.dangerAudit=keepAudit;
 if(keepAuth.sec)S.sec=keepAuth.sec;
 if(keepAuth.staffRoles)S.staffRoles=keepAuth.staffRoles;
 if(keepAuth.bossAI)S.bossAI=keepAuth.bossAI;
 if(keepAuth.reservePay)S.reservePay=keepAuth.reservePay;
 if(keepAuth.expiryCfg)S.expiryCfg=keepAuth.expiryCfg;
 (S.storeAccounts||[]).forEach(function(a){
  var ka=keepAuth.storeAccounts.filter(function(x){
   return x.id===a.id||String(x.merchantId)===String(a.merchantId)})[0];
  if(ka){a.expire=ka.expire;a.status=ka.status;a.licRequired=ka.licRequired;
   a.cloudLicRequired=ka.cloudLicRequired;a.license=ka.license;
   a.cloudLicense=ka.cloudLicense;a.disabledModules=ka.disabledModules}});
 if(keepDangerAuth)S.dangerAuth=keepDangerAuth;
 (S.storeAccounts||[]).forEach(function(a){
  var kh=keepHashes[String(a.merchantId)+"|"+a.account];
  if(kh&&!a.passHash)a.passHash=kh});
 _raiseSeq(S,keepSeq);_seqHighWaterSave();
 /* rev 只升不降 + force 落库: 导入旧备份重启不回退, 单号不重复 */
 try{_forceSaveOnce=true;_lastRev=Math.max(keepRev,S._rev||0)}catch(e){}
 if(S.settings){S.settings.serviceQr=safeQr(S.settings.serviceQr);
  S.settings.serviceLink=safeLink(S.settings.serviceLink)}
 if(S.theme)S.theme.bgImage=safeQr(S.theme.bgImage);
 return true}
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
function runCleanup(manual){
 var cu=ensureCleanup();
 if(!cu.enabled&&!manual)return 0;
 var keepDays=Math.max(1,parseInt(cu.keepDays,10)||30);
 var cutoff=new Date(Date.now()-keepDays*86400000);
 var removed=0;
 function cleanArr(arr,onlyIf){
  if(!Array.isArray(arr))return arr;
  var before=arr.length;
  var kept=arr.filter(function(x){
   if(onlyIf&&!onlyIf(x))return true;
   var d=cleanDateOf(x);
   return !d||d>=cutoff});
  removed+=before-kept.length;
  return kept}
 /* 操作日志不删: 过期(超keepDays)与超500的移入归档, 清理设置真生效(审计53) */
 (function(){var _before=(S.logs||[]).length;
  var _expired=(S.logs||[]).filter(function(x){
   var d=cleanDateOf(x);return d&&d<cutoff});
  if(_expired.length){S.logs=S.logs.filter(function(x){
    return _expired.indexOf(x)<0});
   if(!Array.isArray(S.logsArchive))S.logsArchive=[];
   _expired.slice().reverse().forEach(function(x){
    if(!x.id||!S.logsArchive.some(function(y){return y.id===x.id}))
     S.logsArchive.push(x)})}
  archiveOverflow("logs","logsArchive",500);
  removed+=_before-(S.logs||[]).length})();
 S.accountOps=cleanArr(S.accountOps||[]);
 if(S.wechat)S.wechat.pushLog=cleanArr(S.wechat.pushLog||[]);
 S.printQueue=cleanArr(S.printQueue||[],function(j){
  return j.status!=="queued"});
 S.printFaults=cleanArr(S.printFaults||[]);
 S.printRecords=cleanArr(S.printRecords||[]);
 S.callLogs=cleanArr(S.callLogs||[]);
 S.smsQueue=cleanArr(S.smsQueue||[],function(m){
  return m.status==="待发送"||m.status==="pending"});
 S.inviteLogs=cleanArr(S.inviteLogs||[]);
 S.groupBuyLog=cleanArr(S.groupBuyLog||[]);
 S.reclaimLogs=cleanArr(S.reclaimLogs||[]);
 S.cameraAlarms=cleanArr(S.cameraAlarms||[]);
 S.cameraRecords=cleanArr(S.cameraRecords||[]);
 S.cameraSnaps=cleanArr(S.cameraSnaps||[]);
 S.waitCall=cleanArr(S.waitCall||[],function(q){
  return q.status!=="waiting"&&q.status!=="called"});
 S.queue=cleanArr(S.queue||[],function(q){
  return q.status!=="waiting"&&q.status!=="called"&&q.status!=="排队中"});
 S.reservations=cleanArr(S.reservations||[],function(r){
  return r.status!=="待到店"});
 /* 账单 S.bills、会员 S.members、会员流水、日结、库存流水永不清理 */
 try{var _msKeep=sessionStorage.getItem("dscj_merchant_session");sessionStorage.clear();if(_msKeep)sessionStorage.setItem("dscj_merchant_session",_msKeep)}catch(e){}
 if(typeof calcHist!=="undefined")calcHist=[];
 if(typeof shotUrl!=="undefined")shotUrl="";
 if(window.caches&&caches.keys)
  caches.keys().then(function(keys){
   keys.forEach(function(k){caches.delete(k)})}).catch(function(){});
 cu.lastRun=localToday()+" "+nowT();cu.lastCount=removed;
 log("动态清理","清理过期日志缓存临时数据 "+removed+" 条，保留 "+keepDays
  +" 天，账单会员未删");
 save();
 if(manual){render();toast("已清理 "+removed+" 条过期日志缓存临时数据，账单会员没动")}
 return removed}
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
