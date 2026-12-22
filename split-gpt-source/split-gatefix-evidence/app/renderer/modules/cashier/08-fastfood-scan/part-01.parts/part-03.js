function startVoiceRecording(prefix){
 if(window._voiceRecorder){toast("正在录音，先停止录制");return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
  ||typeof MediaRecorder==="undefined"){
  toast("这台设备不支持录音，可上传语音");return}
 var meta=voiceRecordingFormMeta(prefix,"录音 "+nowT());
 navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
  var mime=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"]
   .filter(function(m){return !MediaRecorder.isTypeSupported||MediaRecorder.isTypeSupported(m)})[0];
  var rec;
  try{rec=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream)}
  catch(e){rec=new MediaRecorder(stream)}
  var chunks=[],started=Date.now();
  window._voiceRecorder=rec;window._voiceRecStream=stream;
  window._voiceRecordingPrefix=prefix;window._voiceRecMeta=meta;
  rec.ondataavailable=function(ev){if(ev.data&&ev.data.size)chunks.push(ev.data)};
  rec.onstop=function(){
   clearInterval(window._voiceRecTimer);window._voiceRecTimer=null;
   stream.getTracks().forEach(function(tr){tr.stop()});
   window._voiceRecorder=null;window._voiceRecStream=null;
   window._voiceRecordingPrefix="";
   var blob=new Blob(chunks,{type:rec.mimeType||"audio/webm"});
   var duration=Math.max(1,Math.round((Date.now()-started)/1000));
   if(blob.size>1500000){
    refreshVoiceRecordingUi(prefix);toast("录得太长了，录短一点");return}
   var fr=new FileReader();
   fr.onload=function(){addVoiceRecording(meta,fr.result,blob.size,duration,prefix)};
   fr.onerror=function(){refreshVoiceRecordingUi(prefix);toast("录音保存失败")};
   fr.readAsDataURL(blob)};
  rec.start();
  refreshVoiceRecordingUi(prefix);
  toast("正在录音，说完点停止录制");
  window._voiceRecTimer=setInterval(function(){
   var sec=Math.floor((Date.now()-started)/1000);
   document.querySelectorAll("[data-voice-rec-status]").forEach(function(el){
    el.textContent="录音中 0:"+String(sec).padStart(2,"0")+" / 1:00"});
   if(sec>=60)stopVoiceRecording()},500);
 }).catch(function(){toast("没拿到麦克风权限，允许后重试")})}
function stopVoiceRecording(){
 if(window._voiceRecorder&&window._voiceRecorder.state!=="inactive")
  window._voiceRecorder.stop()}
function playVoiceRecording(rec,onError){
 if(!rec||!rec.data){if(onError)onError();return false}
 try{
  var v=ensureVoiceCfg(),au=new Audio(rec.data);
  au.volume=Math.min(1,Math.max(0,v.volume==null?1:v.volume));
  _humanAudio=au;
  var p=au.play();
  if(p&&p.catch)p.catch(function(){if(onError)onError()});
  return true;
 }catch(e){if(onError)onError();return false}}
function findVoiceRecording(kind,text){
 var list=voiceRecordings().filter(function(r){
  return r.enabled!==false&&r.data});
 var byTrigger=list.filter(function(r){
  return r.trigger&&text.indexOf(r.trigger)>=0})[0];
 if(byTrigger)return byTrigger;
 var cat=kind==="order"?"scan":kind;
 if(cat){
  var byCat=list.filter(function(r){return r.cat===cat})[0];
  if(byCat)return byCat}
 if(text===voicePreviewText())
  return list.filter(function(r){return r.cat==="welcome"})[0]||null;
 return null}
var VOICE_FEMALE_NAMES=["Xiaoxiao","Xiaoyi","Xiaohan","Xiaomeng","Xiaomo","Xiaorui","Xiaoshuang","Xiaoxuan","Xiaoyan","Xiaoyou","Xiaozhen","Huihui","Yaoyao","Tingting","Mei-Jia","Hanhan","Sin-ji","Tracy","晓","慧慧","瑶瑶","婷婷","美佳","善怡"];
var VOICE_MALE_NAMES=["Yunyang","Yunxi","Yunjian","Yunfeng","Yunhao","Yunxia","Kangkang","云扬","云希","云健","云枫","康康","Danny"];
function ensureVoiceCfg(){
 var v=S.settings.voice||(S.settings.voice={});
 if(v.on===undefined)v.on=true;
 if(v.volume===undefined)v.volume=1;
 if(v.rate===undefined)v.rate=0.92;
 if(v.pitch===undefined)v.pitch=1;
 if(!VOICE_TYPES[v.type])v.type="meadow";if(!v.lang)v.lang="zh-CN";
 if(v.systemVoiceURI===undefined)v.systemVoiceURI="";
 if(v.systemVoiceName===undefined)v.systemVoiceName="";
 if(v.systemVoiceLang===undefined)v.systemVoiceLang="";
 if(!v.customNames||typeof v.customNames!=="object")v.customNames={};
 if(!v.customCats||typeof v.customCats!=="object")v.customCats={};
 if(!Array.isArray(v.exportKeys))v.exportKeys=[];
 if(!Array.isArray(v.recordings))v.recordings=[];
 if(v.activeRecordingId===undefined)v.activeRecordingId="";
 if(!v.events)v.events={pay:true,scan:true,waiter:true,call:true,reserve:true,stock:true,print:true};
 return v}
function voiceTypeName(k){return (VOICE_TYPES[k]||VOICE_TYPES.meadow).name}
function voiceScore(x,vt,wantLang){
 var name=(x.name||"")+" "+(x.voiceURI||""),lang=(x.lang||"").toLowerCase(),want=wantLang.toLowerCase(),sc=0;
 if(lang===want)sc+=120;else if(lang.indexOf(want.slice(0,2))===0)sc+=70;else sc-=60;
 for(var i=0;i<vt.prefer.length;i++)if(name.indexOf(vt.prefer[i])>=0){sc+=110-i*14;break}
 /* 微软神经嗓优先：Natural/Neural 权重最高，Online 次之 */
 if(/natural|neural/i.test(name))sc+=70;
 if(/online/i.test(name))sc+=30;
 if(/microsoft/i.test(name))sc+=15;
 if(/premium|enhanced/i.test(name))sc+=10;
 var isF=VOICE_FEMALE_NAMES.some(function(k){return name.indexOf(k)>=0})||/female|woman|女/i.test(name);
 var isM=VOICE_MALE_NAMES.some(function(k){return name.indexOf(k)>=0})||/\bmale\b|man|男/i.test(name);
 if(vt.gender==="f"){if(isF)sc+=45;if(isM)sc-=120}
 else{if(isM)sc+=45;if(isF)sc-=120}
 if(x.localService)sc+=4;
 return sc}
function pickVoice(typeKey){
 try{if(!typeKey){var exact=selectedSystemVoice();if(exact)return exact}
  var vs=speechSynthesis.getVoices()||[];if(!vs.length)return null;
  var v=ensureVoiceCfg(),vt=VOICE_TYPES[typeKey||v.type]||VOICE_TYPES.meadow;
  var wantLang=vt.lang||v.lang,best=null,bestSc=-1e9;
  vs.forEach(function(x){var sc=voiceScore(x,vt,wantLang);
   if(sc>bestSc){bestSc=sc;best=x}});
  return best}catch(e){return null}}
function voiceNowText(){
 var v=ensureVoiceCfg(),rec=activeVoiceRecording(),exact=selectedSystemVoice();
 var base=(v.systemVoiceURI||v.systemVoiceName)
  ?(exact?systemVoiceLabel(exact):((v.systemVoiceName||"已选语音")+" · 本机暂未找到"))
  :voiceCustomName("meadow",VOICE_TYPES.meadow.name);
 return "当前嗓音："+base+(rec?(" · "+rec.name+(rec.pitchHz?(" · 音高 "+Math.round(rec.pitchHz)+"Hz"):"")):"")
  +" · 音量 "+Math.round((v.volume==null?1:v.volume)*100)+"%";
}
var _speakToken=0,_humanAudio=null;
function speakStop(){
 window._speakingKind="";
 window._catTalkUntil=0;
 _speakToken++;
 try{speechSynthesis.cancel()}catch(e){}
 if(_humanAudio){try{_humanAudio.pause()}catch(e){}_humanAudio=null}}
