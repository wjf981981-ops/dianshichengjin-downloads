function __fsc102295(__fsL102294){
__fsL102294.rest=(__fsL102294.s.slice(__fsL102294.i));__fsL102294.m=__fsL102294.m;
if((__fsL102294.m=__fsL102294.rest.match(/^手机尾号(\d{4})/))){
   __fsL102294.segs.push(vpA("phone_tail_prefix"));
   __fsL102294.segs=__fsL102294.segs.concat(vpDigitsSegs(__fsL102294.m[1]));
   __fsL102294.presetChars+=__fsL102294.m[0].length;__fsL102294.i+=__fsL102294.m[0].length;return {__c:1};}
if((__fsL102294.m=__fsL102294.rest.match(/^(\d+(?:\.\d{1,2})?)元/))){
   __fsL102294.segs=__fsL102294.segs.concat(vpAmountSegs(__fsL102294.m[1]));__fsL102294.presetChars+=__fsL102294.m[0].length;__fsL102294.i+=__fsL102294.m[0].length;return {__c:1};}
if((__fsL102294.m=__fsL102294.rest.match(/^(\d+(?:\.\d+)?)%/))){
   __fsL102294.segs.push(vpA("percent_prefix"));
   __fsL102294.segs=__fsL102294.segs.concat(vpNumSegs(parseInt(__fsL102294.m[1],10)));
   if(__fsL102294.m[1].indexOf(".")>=0){__fsL102294.segs.push(vpA("unit_dot"));
    __fsL102294.segs=__fsL102294.segs.concat(vpDigitsSegs(__fsL102294.m[1].split(".")[1]))}
   __fsL102294.presetChars+=__fsL102294.m[0].length;__fsL102294.i+=__fsL102294.m[0].length;return {__c:1};}
if((__fsL102294.m=__fsL102294.rest.match(/^([A-Za-z]{1,3}\d{1,4})(号桌|桌|号)?/))){
   __fsL102294.segs=__fsL102294.segs.concat(vpDigitsSegs(__fsL102294.m[1]));
   if(__fsL102294.m[2])VP_UNIT_MAP[__fsL102294.m[2]].forEach(function(u){__fsL102294.segs.push(vpA(u))});
   __fsL102294.presetChars+=__fsL102294.m[0].length;__fsL102294.i+=__fsL102294.m[0].length;return {__c:1};}
if((__fsL102294.m=__fsL102294.rest.match(/^(\d+(?:\.\d+)?)(号桌|公斤|小时|分钟|积分|人份|号|桌|人|份|道|杯|瓶|斤|个|件|台|单|张|次|天)/))){
   if(__fsL102294.m[1].indexOf(".")>=0){
    __fsL102294.segs=__fsL102294.segs.concat(vpNumSegs(parseInt(__fsL102294.m[1],10)));
    __fsL102294.segs.push(vpA("unit_dot"));
    __fsL102294.segs=__fsL102294.segs.concat(vpDigitsSegs(__fsL102294.m[1].split(".")[1]))}
   else __fsL102294.segs=__fsL102294.segs.concat(vpNumSegs(parseInt(__fsL102294.m[1],10)));
   VP_UNIT_MAP[__fsL102294.m[2]].forEach(function(u){__fsL102294.segs.push(vpA(u))});
   __fsL102294.presetChars+=__fsL102294.m[0].length;__fsL102294.i+=__fsL102294.m[0].length;return {__c:1};}
if((__fsL102294.m=__fsL102294.rest.match(/^\d{7,}/))){
   __fsL102294.segs=__fsL102294.segs.concat(vpDigitsSegs(__fsL102294.m[0]));__fsL102294.presetChars+=__fsL102294.m[0].length;__fsL102294.i+=__fsL102294.m[0].length;return {__c:1};}
if((__fsL102294.m=__fsL102294.rest.match(/^\d+(?:\.\d+)?/))){
   if(__fsL102294.m[0].indexOf(".")>=0){
    __fsL102294.segs=__fsL102294.segs.concat(vpNumSegs(parseInt(__fsL102294.m[0],10)));
    __fsL102294.segs.push(vpA("unit_dot"));
    __fsL102294.segs=__fsL102294.segs.concat(vpDigitsSegs(__fsL102294.m[0].split(".")[1]))}
   else __fsL102294.segs=__fsL102294.segs.concat(vpNumSegs(parseInt(__fsL102294.m[0],10)));
   __fsL102294.presetChars+=__fsL102294.m[0].length;__fsL102294.i+=__fsL102294.m[0].length;return {__c:1};}
__fsL102294.matched=(null);
}
function __fsc102296(__fsL102294){
for(__fsL102294.j=(0);__fsL102294.j<VOICE_PRESET_PHRASES.length;__fsL102294.j++){
   if(__fsL102294.rest.indexOf(VOICE_PRESET_PHRASES[__fsL102294.j][0])===0){__fsL102294.matched=VOICE_PRESET_PHRASES[__fsL102294.j];break}}
if(__fsL102294.matched){__fsL102294.segs.push(vpA(__fsL102294.matched[1]));
   __fsL102294.presetChars+=__fsL102294.matched[0].length;__fsL102294.i+=__fsL102294.matched[0].length;return {__c:1};}
__fsL102294.last=(__fsL102294.segs[__fsL102294.segs.length-1]);
if(__fsL102294.last&&__fsL102294.last.t)__fsL102294.last.t+=__fsL102294.s[__fsL102294.i];else __fsL102294.segs.push({t:__fsL102294.s[__fsL102294.i]});
__fsL102294.i++
}
function __fsc102298(__fsL102294){
__fsL102294.s=(String(__fsL102294.text||"").replace(/(\d)\.(\d)/g,"$1\u0001$2")
  .replace(/[，。！？、；：,.!?;:\s]/g,"").replace(/\u0001/g,"."));
if(!__fsL102294.s||__fsL102294.s.length>60)return {__r:1,v:(null)};
__fsL102294.segs=([]);__fsL102294.i=(0);__fsL102294.presetChars=(0);
while(__fsL102294.i<__fsL102294.s.length){var __fso102297=__fsc102295(__fsL102294);if(!__fso102297)__fso102297=__fsc102296(__fsL102294);if(__fso102297){if(__fso102297.__b)break;if(__fso102297.__c)continue;if(__fso102297.__r)return __fso102297}}
if(!__fsL102294.segs.length||!__fsL102294.presetChars)return {__r:1,v:(null)};
if(__fsL102294.presetChars/__fsL102294.s.length<0.45)return {__r:1,v:(null)};
return {__r:1,v:(__fsL102294.segs)};
}
function vpGenericSegs(text){var __fsL102294={__this:this,__args:arguments};__fsL102294.text=text;var __hs=[__fsc102298];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102294);if(__o&&__o.__r)return __o.v}}
function __fsc102300(__fsL102299){
__fsL102299.t=(String(__fsL102299.text||"").replace(/\s+/g,"").replace(/。$/,""));
__fsL102299.exact=(VOICE_PRESET_EXACT[__fsL102299.t]||VOICE_PRESET_EXACT[__fsL102299.t+"。"]
  ||VOICE_PRESET_EXACT[__fsL102299.t.replace(/[，。！？、；：]/g,"")]);
if(__fsL102299.exact)return {__r:1,v:([{a:__fsL102299.exact}])};
__fsL102299.m=__fsL102299.m;
if((__fsL102299.m=__fsL102299.t.match(/^收款到账([\d.]+)元，(.+?)(?:支付)?$/))){
  __fsL102299.payMap=({"微信":"yuan_wechat","支付宝":"yuan_alipay","现金":"yuan_cash",
   "刷卡":"yuan_card","会员余额":"yuan_balance","余额":"yuan_balance",
   "挂账":"yuan_credit","签单":"yuan_credit","免单":"yuan_free","组合":"yuan_combo"});
  if(__fsL102299.payMap[__fsL102299.m[2]])
   return {__r:1,v:([{a:"pay_received"}].concat(vpAmountSegs(__fsL102299.m[1],__fsL102299.payMap[__fsL102299.m[2]])))};
  return {__r:1,v:([{a:"pay_received"}].concat(vpAmountSegs(__fsL102299.m[1]),[{t:__fsL102299.m[2]+"支付"}]))};}
if((__fsL102299.m=__fsL102299.t.match(/^(.+?)扫码下单$/)))return {__r:1,v:(vpPrefixSegs(__fsL102299.m[1]).concat([{a:"scan_order"}]))};
if((__fsL102299.m=__fsL102299.t.match(/^(.+?)呼叫服务员$/)))return {__r:1,v:(vpPrefixSegs(__fsL102299.m[1]).concat([{a:"call_waiter"}]))};
if((__fsL102299.m=__fsL102299.t.match(/^(.+?)(?:点餐)?已同步后厨$/)))
  return {__r:1,v:(vpPrefixSegs(__fsL102299.m[1]).concat([{a:"sync_kitchen"}]))};
if((__fsL102299.m=__fsL102299.t.match(/^请(\d+)号顾客取餐，?(.*)$/))){
  __fsL102299.ps=([{a:"please"}].concat(vpNumSegs(parseInt(__fsL102299.m[1],10)),[{a:"pickup_suffix"}]));
  if(__fsL102299.m[2])__fsL102299.ps=__fsL102299.ps.concat(vpGenericSegs(__fsL102299.m[2])||[{t:__fsL102299.m[2]}]);
  return {__r:1,v:(__fsL102299.ps)};}
}
function __fsc102301(__fsL102299){
if((__fsL102299.m=__fsL102299.t.match(/^等位时间到，请(\d+)号(.+?)入座$/)))
  return {__r:1,v:([{a:"wait_time"},{a:"please"}].concat(vpNumSegs(parseInt(__fsL102299.m[1],10)),[{a:"seat_suffix"}]))};
if((__fsL102299.m=__fsL102299.t.match(/^请(\d+)号(.+?)入座$/)))
  return {__r:1,v:([{a:"please"}].concat(vpNumSegs(parseInt(__fsL102299.m[1],10)),[{a:"seat_suffix"}]))};
if((__fsL102299.m=__fsL102299.t.match(/^打印故障，(.+?)，单据已保留在补打队列，请检查打印机$/)))
  return {__r:1,v:([{a:"print_fault"},{t:__fsL102299.m[1]},{a:"print_queue"}])};
if((__fsL102299.m=__fsL102299.t.match(/^打印故障，(.+)$/)))return {__r:1,v:([{a:"print_fault"},{t:__fsL102299.m[1]}])};
if((__fsL102299.m=__fsL102299.t.match(/^补打成功，(.+?)已打印$/)))return {__r:1,v:([{a:"reprint_success"},{t:__fsL102299.m[1]}])};
if((__fsL102299.m=__fsL102299.t.match(/^库存预警，(.+?)只剩([\d.]+)(公斤|斤|瓶|箱|袋|个|份)?$/))){
  __fsL102299.ss=([{a:"stock_warn"},{t:__fsL102299.m[1]},{a:"only_left"}]
   .concat(vpNumSegs(parseInt(__fsL102299.m[2],10))));
  if(__fsL102299.m[2].indexOf(".")>=0){__fsL102299.ss.push(vpA("unit_dot"));
   __fsL102299.ss=__fsL102299.ss.concat(vpDigitsSegs(__fsL102299.m[2].split(".")[1]))}
  if(__fsL102299.m[3]&&VP_UNIT_MAP[__fsL102299.m[3]])__fsL102299.ss.push(vpA(VP_UNIT_MAP[__fsL102299.m[3]][0]));
  else if(__fsL102299.m[3])__fsL102299.ss.push({t:__fsL102299.m[3]});
  return {__r:1,v:(__fsL102299.ss)};}
if((__fsL102299.m=__fsL102299.t.match(/^库存预警，(.+?)，请及时补货$/)))
  return {__r:1,v:([{a:"stock_warn"},{t:__fsL102299.m[1]},{a:"restock"}])};
if((__fsL102299.m=__fsL102299.t.match(/^库存预警，(.+)$/)))return {__r:1,v:([{a:"stock_warn"},{t:__fsL102299.m[1]}])};
}
function __fsc102302(__fsL102299){
if((__fsL102299.m=__fsL102299.t.match(/^(.+?)已沽清，请及时补货$/)))
  return {__r:1,v:([{t:__fsL102299.m[1]},{a:"soldout"},{a:"restock"}])};
if((__fsL102299.m=__fsL102299.t.match(/^(.+?)已沽清$/)))return {__r:1,v:([{t:__fsL102299.m[1]},{a:"soldout"}])};
if((__fsL102299.m=__fsL102299.t.match(/^(.+?)已恢复供应$/)))return {__r:1,v:([{t:__fsL102299.m[1]},{a:"soldout_recover"}])};
if((__fsL102299.m=__fsL102299.t.match(/^预订客人(.+?)已到店，请接待到(.+)$/)))
  return {__r:1,v:([{t:"预订客人"+__fsL102299.m[1]},{a:"guest_arrived"}].concat(vpPrefixSegs(__fsL102299.m[2])))};
if((__fsL102299.m=__fsL102299.t.match(/^来电(\d+)，请接预订$/)))
  return {__r:1,v:([{a:"incoming"}].concat(vpDigitsSegs(__fsL102299.m[1]),[{a:"reserve_answer"}]))};
if((__fsL102299.m=__fsL102299.t.match(/^新会员(.+?)扫码办会员成功$/)))return {__r:1,v:([{a:"member_new"}])};
return {__r:1,v:(vpGenericSegs(__fsL102299.t))};
}
function voicePresetSegments(text){var __fsL102299={__this:this,__args:arguments};__fsL102299.text=text;var __hs=[__fsc102300,__fsc102301,__fsc102302];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102299);if(__o&&__o.__r)return __o.v}}
function __fsc102305(__fsL102303){
__fsL102303.au=(new Audio("voice/"+__fsL102303.seg.a+".mp3"));
__fsL102303.au.volume=Math.min(1,Math.max(0,__fsL102303.__up.v.volume==null?1:__fsL102303.__up.v.volume));
try{__fsL102303.au.playbackRate=Math.min(1.25,Math.max(0.8,(__fsL102303.__up.v.rate||0.92)/0.92))}catch(e){}
_humanAudio=__fsL102303.au;
__fsL102303.done=(false);
__fsL102303.go=function go(){if(__fsL102303.done)return;__fsL102303.done=true;__fsL102303.__up.next()};
__fsL102303.au.onended=__fsL102303.go;
__fsL102303.au.onerror=function(){if(__fsL102303.done)return;__fsL102303.done=true;
    /* 音频包缺失：整句回退系统语音，不再拼接 */
    if(__fsL102303.__up.token===_speakToken)speakBrowser(__fsL102303.__up.fallbackText,__fsL102303.__up.token)};
(__fsL102303.au.play()||Promise.resolve()).catch(function(){if(!__fsL102303.done){__fsL102303.done=true;
    if(__fsL102303.__up.token===_speakToken)speakBrowser(__fsL102303.__up.fallbackText,__fsL102303.__up.token)}});
}
function __fsc102307(__fsL102303){
if(__fsL102303.seg.t){
   try{__fsL102303.u=(new SpeechSynthesisUtterance(retailText(__fsL102303.seg.t)));
    __fsL102303.vt=(VOICE_TYPES.meadow);
    __fsL102303.u.lang="zh-CN";
    __fsL102303.u.volume=Math.min(1,Math.max(0,__fsL102303.__up.v.volume==null?1:__fsL102303.__up.v.volume));
    __fsL102303.u.rate=Math.min(1.6,Math.max(0.5,(__fsL102303.__up.v.rate||0.92)*__fsL102303.vt.rateMul));
    __fsL102303.u.pitch=Math.min(2,Math.max(0.5,__fsL102303.vt.pitch*(__fsL102303.__up.v.pitch||1)*voiceRecordingPitchMul(activeVoiceRecording())));
    __fsL102303.voice=(pickVoice());if(__fsL102303.voice)__fsL102303.u.voice=__fsL102303.voice;
    __fsL102303.done2=(false);
    function go2(){if(__fsL102303.done2)return;__fsL102303.done2=true;__fsL102303.__up.next()}
    __fsL102303.u.onend=go2;__fsL102303.u.onerror=go2;
    speechSynthesis.speak(__fsL102303.u);
    setTimeout(go2,1200+__fsL102303.seg.t.length*420);
   }catch(e){__fsL102303.__up.next()}
  }else __fsL102303.__up.next()
}
function __fsc102309(__fsL102303){
if(__fsL102303.__up.token!==_speakToken)return {__r:1,v:undefined};
if(__fsL102303.__up.i>=__fsL102303.__up.segs.length)return {__r:1,v:undefined};
__fsL102303.seg=(__fsL102303.__up.segs[__fsL102303.__up.i++]);
if(__fsL102303.seg.a){var __fso102306=__fsc102305(__fsL102303);if(__fso102306&&(__fso102306.__r||__fso102306.__b||__fso102306.__c))return __fso102306;}else{var __fso102308=__fsc102307(__fsL102303);if(__fso102308&&(__fso102308.__r||__fso102308.__b||__fso102308.__c))return __fso102308;}
}
function __fsd102304(Lup,__this,__args){var __fsL102303={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc102309];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102303);if(__o&&__o.__r)return __o.v}}
function __fsc102310(__fsL102303){
__fsL102303.next=function next(){return __fsd102304(__fsL102303,this,arguments)};
}
function __fsc102311(__fsL102303){
__fsL102303.v=(ensureVoiceCfg());__fsL102303.i=(0);
__fsL102303.next()
}
function speakPresetSegments(segs,token,fallbackText){var __fsL102303={__this:this,__args:arguments};__fsL102303.segs=segs;__fsL102303.token=token;__fsL102303.fallbackText=fallbackText;var __hs=[__fsc102310,__fsc102311];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102303);if(__o&&__o.__r)return __o.v}}
function speakPresetOrBrowser(text,token){
 if(selectedSystemVoice()){speakBrowser(text,token);return}
 var segs=voicePresetSegments(text);
 if(segs&&segs.length){speakPresetSegments(segs,token,text);return}
 speakBrowser(text,token)}
function speak(text,force,kind){
 var v=ensureVoiceCfg();if(!v.on&&!force)return;
 text=String(text||"").trim();if(!text)return;
 speakStop();var token=_speakToken;
 window._catTalkUntil=Date.now()+Math.min(14000,1200+text.length*240);
 try{applyCat()}catch(e){}
 var rec=findVoiceRecording(kind,text);
 if(rec){
  playVoiceRecording(rec,function(){
   if(token===_speakToken)speakPresetOrBrowser(text,token)});
  return}
 speakPresetOrBrowser(text,token)}
function voicePreviewText(){
 var exact=selectedSystemVoice();
 if(exact)return systemVoicePreviewText(exact);
 return "您好呀，欢迎光临。我是您的小助手，祝您生意兴隆哦。"}
window.voiceSliderPreview=function(){
 var v=ensureVoiceCfg();
 var r=document.getElementById("vc-rate")||document.getElementById("av-rate");
 var pi=document.getElementById("vc-pitch")||document.getElementById("av-pitch");
 if(r)v.rate=parseFloat(r.value)||v.rate;
 if(pi)v.pitch=parseFloat(pi.value)||1;
 save();speak(voicePreviewText(),true);
 var el=document.getElementById("voiceNow");if(el)el.textContent=voiceNowText()};
function printFaultVoiceMuted(){
 if(S.settings&&S.settings.printFaultAlert===false)return true;
 var n=(S.printQueue||[]).filter(function(j){
  return j.status==="failed"||j.status==="queued"}).length;
 return n>0&&window._pfDismiss!=null&&window._pfDismiss>=n}
function stopPrintFaultVoice(){
 if(window._speakingKind==="print"&&typeof speakStop==="function")speakStop()}
function announce(kind,text){
 var v=ensureVoiceCfg();
 if(v.events&&v.events[kind]===false)return;
 if(kind==="print"&&printFaultVoiceMuted())return;
 window._speakingKind=kind;
 speak(text,false,kind);log("语音播报",text);save()}
/* 点击音效：开关 / 种类 / 音量，点菜与结账不同音 */
var _audioCtx=null;
function clickSoundCfg(){
 if(!S.settings.clickSound)
  S.settings.clickSound={on:true,type:"crisp",volume:0.6};
 if(S.settings.clickSound.vibrate===undefined)
  S.settings.clickSound.vibrate=true;
 if(!S.settings.clickSound.vibrateLevel)
  S.settings.clickSound.vibrateLevel="mid";
 return S.settings.clickSound}
function clickVibrate(kind){
 var cfg=clickSoundCfg();
 if(!cfg.vibrate||!navigator.vibrate)return;
 var base=cfg.vibrateLevel==="weak"?12:cfg.vibrateLevel==="strong"?45:25;
 try{
  if(kind==="pay")navigator.vibrate([base,60,base,60,base*2]);
  else if(kind==="dish")navigator.vibrate(base);
  else navigator.vibrate(Math.max(8,Math.round(base*0.6)));
 }catch(e){}}
function playClickSound(kind){
 var cfg=clickSoundCfg();
 if(!cfg.on||cfg.type==="none")return;
 var custom=cfg.custom&&cfg.custom[kind];
 if(custom&&custom.data){
  try{var au=new Audio(custom.data);
   au.volume=Math.min(1,Math.max(0,cfg.volume==null?0.6:cfg.volume));
   au.play()}catch(e){}
  return}
 try{
  if(!_audioCtx)_audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  if(_audioCtx.state==="suspended")_audioCtx.resume();
  var vol=Math.min(1,Math.max(0,cfg.volume==null?0.6:cfg.volume))*0.5;
  var types={crisp:{wave:"sine",dish:[880],pay:[880,1320],click:[660]},
   coin:{wave:"square",dish:[988,1319],pay:[988,1319,1568,2093],click:[988]},
   cashier:{wave:"triangle",dish:[659,880],pay:[523,659,784,1046],click:[587]},
   bell:{wave:"sine",dish:[1568],pay:[1568,2093],click:[1319]},
   sweet:{wave:"sine",dish:[784,988],pay:[784,988,1175],click:[659]},
   game:{wave:"square",dish:[523,784],pay:[523,659,784,1046,1319],click:[440]},
   soft:{wave:"triangle",dish:[523],pay:[523,784],click:[440]},
   electronic:{wave:"square",dish:[1046],pay:[1046,1568],click:[784]},
   wood:{wave:"sine",dish:[392],pay:[392,587],click:[330]}};
  var t=types[cfg.type]||types.crisp;
  var notes=kind==="pay"?t.pay:kind==="dish"?t.dish:t.click;
  notes.forEach(function(freq,i){
   var o=_audioCtx.createOscillator(),g=_audioCtx.createGain();
   var start=_audioCtx.currentTime+i*0.11;
   o.type=t.wave;o.frequency.value=freq;
   g.gain.setValueAtTime(vol,start);
   g.gain.exponentialRampToValueAtTime(0.001,start+0.16);
   o.connect(g);g.connect(_audioCtx.destination);
   o.start(start);o.stop(start+0.18)});
 }catch(e){}}
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=function(){
 try{refreshSystemVoicePickers()}catch(e){}};
/* 等位进度：当前叫到几号（最近一次叫号）+ 下一号（等待中最小号） */
function waitNowHtml(){
 var called=(S.waitCall||[]).filter(function(q){return q.status==="called"});
 var waiting=(S.waitCall||[]).filter(function(q){return q.status==="waiting"})
  .sort(function(a,b){return a.num-b.num});
 var cur=called.length?called.slice().sort(function(a,b){
  return (b.calledAt||0)-(a.calledAt||0)||b.num-a.num})[0]:null;
 var nxt=waiting.length?waiting[0]:null;
 function cell(label,q,main){
  return '<div style="flex:1 1 0;min-width:0;padding:10px 18px;text-align:center">'
   +'<div style="font-size:13px;color:var(--muted,#8a7a5c)">'+label+'</div>'
   +'<div style="font-size:'+(main?"34px":"26px")+';font-weight:800;line-height:1.15;white-space:nowrap">'
   +(q?q.num+" 号":"—")+'</div>'
   +'<div style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'
   +(q?esc(q.name||"")+" "+q.people+"人":"")+'</div></div>'}
 return '<div id="waitNowBar" style="display:flex;align-items:stretch;margin:4px 0 14px;'
  +'border:1.5px solid #c9a86a;box-shadow:0 0 0 2px #fff,0 0 0 3px rgba(201,168,106,.45);'
  +'border-radius:14px;background:rgba(255,255,255,.55)">'
  +cell("当前叫到",cur,true)
  +'<div style="width:1px;background:rgba(201,168,106,.55);margin:12px 0"></div>'
  +cell("下一号",nxt,false)
  +'<div style="width:1px;background:rgba(201,168,106,.55);margin:12px 0"></div>'
  +'<div style="flex:1 1 0;min-width:0;padding:10px 18px;text-align:center">'
  +'<div style="font-size:13px;color:var(--muted,#8a7a5c)">等位中</div>'
  +'<div style="font-size:26px;font-weight:800;line-height:1.15;white-space:nowrap">'
  +(called.length+waiting.length)+" 组</div>"
  +'<div style="font-size:14px">&nbsp;</div></div></div>'}
function waitListHtml(){
 var list=(S.waitCall||[]).filter(function(q){
  return q.status==="waiting"||q.status==="called"});
 var nowHM=nowT();
 if(!list.length)return '<div class="muted">暂无等位</div>';
 return list.map(function(q){
  var due=q.time&&q.status==="waiting"&&q.time<=nowHM;
  return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
   +'<b style="font-size:18px">'+q.num+' 号</b><span>'+esc(q.name)+" "+q.people+"人"
   +(q.phone?" · "+esc(maskPhone(q.phone)):"")+"</span>"
   +(q.time?'<span class="badge '+(due?"b-busy":"b-res")+'">预约 '+esc(q.time)+(due?" · 时间到":"")+"</span>"
           :'<span class="badge b-free">立即等位</span>')
   +(q.status==="called"?'<span class="badge b-busy">已叫号</span>':"")
   +(q.passed&&q.status!=="called"?'<span class="badge b-black">已过号</span>':"")
   +'<span class="grow" style="flex:1 1 0;min-width:0"></span>'
   +'<button class="btn pri" data-act="wait-call" data-id="'+q.id+'">'+(q.status==="called"?"重叫":"叫号")+"</button>"
   +'<button class="btn" data-act="wait-reprint" data-id="'+q.id+'">打印号码</button>'
   +'<button class="btn" data-act="fd-wait-pass" data-id="'+q.id+'">过号</button>'
   +'<button class="btn" data-act="wait-seat" data-id="'+q.id+'">入座</button>'
   +'<button class="btn" data-act="wait-cancel" data-id="'+q.id+'">取消</button></div>'}).join("")}
function waitCount(){return (S.waitCall||[]).filter(function(q){
 return q.status==="waiting"||q.status==="called"}).length}
/* 等位取号弹窗：取号打印和等位名单在同一个弹窗里（原等位列表合并进来）；
   名单里叫号/取消后刷新弹窗，正在填的姓名电话人数不丢 */
function waitOpenModal(fresh){
 var keep={};
 if(!fresh)["wt-name","wt-phone","wt-people","wt-time","wt-note"].forEach(function(i){
  var e=document.getElementById(i);if(e)keep[i]=e.value});
 showModal("<h2>等位取号</h2>"
  +waitNowHtml()
  +'<div class="cols"><label class="f"><span>姓名</span><input id="wt-name" placeholder="客人姓名，可不填" aria-label="等位姓名"></label>'
  +'<label class="f"><span>手机号</span><input id="wt-phone" placeholder="手机号，可不填" inputmode="tel" aria-label="等位手机号"></label>'
  +'<label class="f"><span>人数</span><input id="wt-people" type="number" value="2" min="1" aria-label="等位人数"></label>'
  +'<label class="f"><span>等位时间（不填就是现在）</span><input id="wt-time" type="time" aria-label="等位时间"></label></div>'
  +'<label class="f"><span>备注</span><input id="wt-note" placeholder="如 靠窗 / 儿童椅 / 包间" aria-label="等位备注"></label>'
  +'<p class="muted">点「打印等位号码」自动取号并打印号码单给客人，同时登记到下面名单。</p>'
  +'<h3 style="margin:16px 0 2px">等位名单（'+waitCount()+' 组）</h3>'
  +'<div id="waitListInModal">'+waitListHtml()+'</div>'
  +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
  +'<button class="btn" data-act="wait-register">只登记不打印</button>'
  +'<button class="btn pri big" data-act="wait-print">打印等位号码</button></div>',true);
 Object.keys(keep).forEach(function(i){
  var e=document.getElementById(i);if(e)e.value=keep[i]})}
function waitCallHtml(){
 var list=(S.waitCall||[]).filter(function(q){
  return q.status==="waiting"||q.status==="called"});
 var h=waitNowHtml()+'<div class="card"><h3>等位取号</h3>'
  +'<div class="info-grid" style="margin-bottom:12px">'
  +'<div><div class="l">等位中</div><div class="v">'+list.filter(function(q){return q.status==="waiting"}).length+' 组</div></div>'
  +'<div><div class="l">已叫号</div><div class="v">'+list.filter(function(q){return q.status==="called"}).length+' 组</div></div></div>'
  +'<div class="row" style="align-items:flex-end">'
  +'<label class="f grow"><span>姓名</span><input id="wc-name" placeholder="姓名" aria-label="等位姓名"></label>'
  +'<label class="f grow"><span>手机号</span><input id="wc-phone" placeholder="手机号" inputmode="tel" aria-label="等位手机号"></label>'
  +'<label class="f"><span>人数</span><input id="wc-people" type="number" placeholder="人数" style="width:90px" aria-label="等位人数"></label>'
  +'<label class="f"><span>等位时间</span><input id="wc-time" type="time" aria-label="等位时间"></label></div>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big grow" data-act="wait-add" data-mode="now">立即等位</button>'
  +'<button class="btn teal big grow" data-act="wait-add" data-mode="time">按所选时间等位</button></div></div>';
 h+='<div class="card" id="waitListCard"><h3>等位中（'+list.length+'）</h3>'
  +waitListHtml()
  +"</div>";
 return h}
/* 叫号器链接状态必须诚实：只有真收到设备应答才算已链接。电脑版程序桥接在
   收到叫号器硬件应答后回调 window.__dscjCallerAck()；只打开设置开关不算，
   此时叫号实际走系统语音。应答标记只存内存、不落盘，刷新后重新未验证。 */
var _callerAckAt=0;
function callerVerified(){return !!_callerAckAt}
window.__dscjCallerAck=function(){_callerAckAt=Date.now();
 if(typeof render==="function")try{render()}catch(e){}};
/* 叫号器链接：叫号走设备里叫号器的前缀/后缀/语音/音量/语速/重复次数；
   叫号器没启用时退回系统语音播报 */
function callerSpeakText(text){
 var cl=ensureDevices().caller;
 if(!cl.on)return false;
 try{var vtk=Object.keys(VOICE_TYPES).filter(function(k){
   return VOICE_TYPES[k].name===cl.voice})[0];
  var vt=VOICE_TYPES[vtk]||VOICE_TYPES.meadow,reps=parseInt(cl.repeat,10)||1;
  var cv=pickVoice(vtk);
  for(var i=0;i<reps;i++){var u=new SpeechSynthesisUtterance(text);
   if(cv)u.voice=cv;
   u.lang=vt.lang||"zh-CN";u.volume=cl.volume/100;u.pitch=vt.pitch;
   u.rate=(cl.rate==="慢"?0.8:cl.rate==="快"?1.25:1)*vt.rateMul;
   speechSynthesis.speak(u)}}catch(e){}
 log("叫号器",text+" · "+cl.conn);return true}
/* ---------- 语音读客户信息 + 制作单二维码扫码自动叫号 ----------
   制作单/后厨单上印二维码（内容 DSCJ1|CALL|...，只带号码/单号/桌台/姓名/手机尾号），
   扫码枪（键盘模式）或摄像头扫到就自动叫号，并按语音设置读客户信息。 */
function voiceCallCfg(){
 var v=S.settings.voice;
 if(!v.callQr||typeof v.callQr!=="object")v.callQr={};
 var c=v.callQr;
 if(c.on===undefined)c.on=true;
 if(!c.showBtnByMode||typeof c.showBtnByMode!=="object"){c.showBtnByMode={};
  if(c.showBtn===false){c.showBtnByMode["快餐"]=false;c.showBtnByMode["奶茶"]=false}}
 if(c.readCustomer===undefined)c.readCustomer=true;
 if(c.printQr===undefined)c.printQr=true;
 if(!c.phone)c.phone="tail";
 if(!c.template)c.template="请{号码}号顾客取餐，{姓名}，{手机}，{菜品}";
 if(!c.templateTable)c.templateTable="{桌台}桌{姓名}，{人数}，{菜品}已做好";
 return c}
function phoneTail(ph){var d=String(ph||"").replace(/\D/g,"");
 return d.length>=4?d.slice(-4):""}
function callSpeakText(info){
 var c=voiceCallCfg();
 if(!c.readCustomer)return "";
 var tpl=info.num?c.template:c.templateTable;
 var phoneTxt="";
 if(info.phone&&c.phone==="full")phoneTxt="手机号"+info.phone;
 else if((info.phone||info.tail)&&c.phone==="tail")
  phoneTxt="手机尾号"+(phoneTail(info.phone)||info.tail);
 var txt=tpl.replace(/\{号码\}/g,info.num||"")
  .replace(/\{姓名\}/g,info.name||"")
  .replace(/\{手机\}/g,phoneTxt)
  .replace(/\{桌台\}/g,info.table||"")
  .replace(/\{人数\}/g,info.people?info.people+"人":"")
  .replace(/\{菜品\}/g,(info.items||"").replace(/\n/g,"、"))
  .replace(/\{店名\}/g,S.store.name||"");
 txt=txt.replace(/[，,、]{2,}/g,"，").replace(/^[，,、\s]+/,"")
  .replace(/[，,、\s]+$/,"").replace(/，([。！？])/g,"$1");
 return txt}
function callPickup(num,info){
 var cl=ensureDevices().caller;
 var txt=info?callSpeakText(Object.assign({},info,{num:num||info.num})):"";
 if(txt){
  if(!callerSpeakText(txt))announce("call",txt);
  return cl.on&&callerVerified()}
 if(!callerSpeakText(cl.prefix+num+cl.suffix))
  announce("call","请 "+num+" 号顾客取餐");
 return cl.on&&callerVerified()}
