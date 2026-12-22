window.selectVoiceExportAll=function(prefix,on){
 var box=document.getElementById(prefix+"-sys-voice");
 if(box)box.querySelectorAll("[data-voice-export]").forEach(function(cb){
  if(cb.checked!==on){cb.checked=on;window.toggleVoiceExport(cb)}});
 document.querySelectorAll("[data-voice-export-rec]").forEach(function(cb){
  if(cb.checked!==on){cb.checked=on;window.toggleVoiceExport(cb)}});
 toast(on?"已全选导出":"已全不选")};
window.selectVoiceExportForeign=function(prefix){
 var box=document.getElementById(prefix+"-sys-voice");if(!box)return;
 box.querySelectorAll("[data-voice-row]").forEach(function(r){
  var cb=r.querySelector("[data-voice-export]");if(!cb)return;
  var on=r.getAttribute("data-cat")==="外国语音";
  if(cb.checked!==on){cb.checked=on;window.toggleVoiceExport(cb)}});
 toast("已只选外国语音")};
function findSystemVoiceByEk(ek){var key=ek;try{key=decodeURIComponent(ek)}catch(e){}
 return sortedSystemVoices().filter(function(x){return systemVoiceKey(x)===key})[0]||null}
function setSystemVoice(x){var v=ensureVoiceCfg();
 v.systemVoiceURI=x.voiceURI||"";v.systemVoiceName=x.name||"";v.systemVoiceLang=x.lang||"";
 v.lang=x.lang||v.lang}
window.selectSystemVoiceKey=function(ek){var x=findSystemVoiceByEk(ek);
 if(!x){toast("这把语音本机暂未找到");return}
 setSystemVoice(x);save();refreshSystemVoicePickers();
 speak(systemVoicePreviewText(x),true);toast("语音："+systemVoiceLabel(x))};
window.previewSystemVoice=function(ek){var x=findSystemVoiceByEk(ek);if(!x)return;
 var v=ensureVoiceCfg(),sv={u:v.systemVoiceURI,n:v.systemVoiceName,l:v.systemVoiceLang,lang:v.lang};
 setSystemVoice(x);speak(systemVoicePreviewText(x),true);
 v.systemVoiceURI=sv.u;v.systemVoiceName=sv.n;v.systemVoiceLang=sv.l;v.lang=sv.lang};
function clearSystemVoiceSel(){var v=ensureVoiceCfg();
 v.systemVoiceURI="";v.systemVoiceName="";v.systemVoiceLang="";v.lang="zh-CN";v.type="meadow"}
window.selectMeadowVoice=function(){clearSystemVoiceSel();save();refreshSystemVoicePickers();
 speak(voicePreviewText(),true);
 toast("语音："+voiceCustomName("meadow",VOICE_TYPES.meadow.name))};
window.previewMeadowVoice=function(){var v=ensureVoiceCfg(),
 sv={u:v.systemVoiceURI,n:v.systemVoiceName,l:v.systemVoiceLang,lang:v.lang};
 clearSystemVoiceSel();speak("您好呀，欢迎光临。我是您的小助手，祝您生意兴隆哦。",true);
 v.systemVoiceURI=sv.u;v.systemVoiceName=sv.n;v.systemVoiceLang=sv.l;v.lang=sv.lang};
function systemVoicePreviewText(x){
 var lang=String((x&&x.lang)||"").toLowerCase().split("-")[0];
 var samples={zh:"您好，欢迎光临，祝您生意兴隆。",
  en:"Hello, welcome. Thank you for coming.",
  ja:"こんにちは。いらっしゃいませ。ありがとうございます。",
  ko:"안녕하세요. 어서 오세요. 감사합니다.",
  fr:"Bonjour, bienvenue. Merci beaucoup.",de:"Hallo, herzlich willkommen. Vielen Dank.",
  es:"Hola, bienvenido. Muchas gracias.",pt:"Olá, bem-vindo. Muito obrigado.",
  it:"Ciao, benvenuto. Grazie mille.",ru:"Здравствуйте, добро пожаловать. Спасибо.",
  ar:"مرحباً، أهلاً وسهلاً. شكراً لكم.",hi:"नमस्ते, आपका स्वागत है। धन्यवाद।",
  th:"สวัสดี ยินดีต้อนรับ ขอบคุณค่ะ",vi:"Xin chào, chào mừng quý khách. Cảm ơn bạn.",
  id:"Halo, selamat datang. Terima kasih.",nl:"Hallo, welkom. Hartelijk dank.",
  pl:"Dzień dobry, witamy. Dziękujemy.",tr:"Merhaba, hoş geldiniz. Teşekkür ederiz."};
 return samples[lang]||samples.en}
function voiceDownload(name,blob){var a=document.createElement("a");
 a.href=URL.createObjectURL(blob);a.download=name;
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(function(){try{URL.revokeObjectURL(a.href)}catch(e){}},2000)}
function __fsc102263(__fsL102260){
if(__fsL102260.key==="meadow"){__fsL102260.__up.voices.push({key:"meadow",kind:"preset",
   customName:voiceCustomName("meadow",""),category:voiceCustomCat("meadow","客服小助手"),
   name:VOICE_TYPES.meadow.name,voiceURI:"",lang:"zh-CN"});return {__r:1,v:undefined};}
if(__fsL102260.key.indexOf("rec:")===0){
   __fsL102260.rec=(voiceRecordings().filter(function(r){return r.id===__fsL102260.key.slice(4)})[0]);
   if(__fsL102260.rec)__fsL102260.__up.recordings.push({id:__fsL102260.rec.id,name:__fsL102260.rec.name,cat:__fsL102260.rec.cat,
    category:voiceRecordCatName(__fsL102260.rec.cat),trigger:__fsL102260.rec.trigger||"",data:__fsL102260.rec.data,
    size:__fsL102260.rec.size||0,duration:__fsL102260.rec.duration||0,pitchHz:__fsL102260.rec.pitchHz||0,
    enabled:__fsL102260.rec.enabled!==false});return {__r:1,v:undefined};}
__fsL102260.x=(__fsL102260.__up.vs.filter(function(y){return systemVoiceKey(y)===__fsL102260.key})[0]);
}
function __fsc102264(__fsL102260){
if(__fsL102260.x)__fsL102260.__up.voices.push({key:__fsL102260.key,kind:"system",customName:voiceCustomName(__fsL102260.key,""),
   category:voiceCustomCat(__fsL102260.key,systemVoiceDefaultCat(__fsL102260.x)),name:__fsL102260.x.name||"",
   voiceURI:__fsL102260.x.voiceURI||"",lang:__fsL102260.x.lang||"",localService:!!__fsL102260.x.localService});
  else{__fsL102260.parts=(__fsL102260.key.split("\u0001"));
   __fsL102260.__up.voices.push({key:__fsL102260.key,kind:"system",customName:voiceCustomName(__fsL102260.key,""),
    category:voiceCustomCat(__fsL102260.key,"外国语音"),name:__fsL102260.parts[1]||"",
    voiceURI:__fsL102260.parts[0]||"",lang:__fsL102260.parts[2]||"",localService:false})}
}
function __fsd102262(Lup,__this,__args,key){var __fsL102260={__up:Lup,__this:__this,__args:__args};__fsL102260.key=key;var __hs=[__fsc102263,__fsc102264];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102260);if(__o&&__o.__r)return __o.v}}
function __fsp102261(__fsL102260){return (function (key){return __fsd102262(__fsL102260,this,arguments,key)})}
function __fsc102265(__fsL102260){
__fsL102260.keys=(voiceExportKeys().slice());
if(!__fsL102260.keys.length){toast("先勾选要导出的语音");return {__r:1,v:undefined};}
__fsL102260.vs=(sortedSystemVoices());__fsL102260.voices=([]);__fsL102260.recordings=([]);
void((__fsL102260.keys).forEach(__fsp102261(__fsL102260)));
__fsL102260.pack=({app:"点石成金",kind:"voice-pack",version:1,
  exportedAt:new Date().toISOString(),voices:__fsL102260.voices,recordings:__fsL102260.recordings});
voiceDownload("点食成金语音包.json",
  new Blob([JSON.stringify(__fsL102260.pack,null,2)],{type:"application/json"}));
toast("已导出 "+(__fsL102260.voices.length+__fsL102260.recordings.length)+" 个语音")
}
window.exportSelectedVoices=function (){var __fsL102260={__this:this,__args:arguments};var __hs=[__fsc102265];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102260);if(__o&&__o.__r)return __o.v}};
window.exportVoiceRecording=function(id){
 var rec=voiceRecordings().filter(function(r){return r.id===id})[0];
 if(!rec||!rec.data){toast("这条录音没有音频");return}
 var mime=(String(rec.data).match(/^data:([^;,]+)/)||[])[1]||"audio/webm";
 var ext={"audio/webm":"webm","audio/mp4":"m4a","audio/ogg":"ogg",
  "audio/mpeg":"mp3","audio/wav":"wav","audio/x-wav":"wav"}[mime]||"webm";
 var a=document.createElement("a");a.href=rec.data;
 a.download=(rec.name||"录音")+"."+ext;
 document.body.appendChild(a);a.click();a.remove();
 toast("已导出录音："+rec.name)};
function __fsc102269(__fsL102266){
__fsL102266.pack=(JSON.parse(String(__fsL102266.__up.fr.result||"")));
if(!__fsL102266.pack||__fsL102266.pack.kind!=="voice-pack")throw new Error("bad");
__fsL102266.v=(ensureVoiceCfg());__fsL102266.n=(0);
(__fsL102266.pack.voices||[]).forEach(function(x){if(!x||!x.key)return;
    if(x.customName)__fsL102266.v.customNames[x.key]=x.customName;
    if(x.category)__fsL102266.v.customCats[x.key]=x.category;__fsL102266.n++});
}
function __fsc102270(__fsL102266){
(__fsL102266.pack.recordings||[]).forEach(function(r){if(!r||!r.data)return;
    var exists=voiceRecordings().some(function(y){return y.id===r.id});
    voiceRecordings().unshift({id:exists?uid("vr"):(r.id||uid("vr")),
     name:r.name||"录音",cat:r.cat||"custom",trigger:r.trigger||"",data:r.data,
     size:r.size||0,duration:r.duration||0,enabled:r.enabled!==false,
     pitchHz:r.pitchHz||0,createdAt:Date.now()});__fsL102266.n++});
save();
refreshSystemVoicePickers();
if(document.getElementById("voicePanel"))aiServiceModal();else render();
toast("已导入 "+__fsL102266.n+" 个语音");
}
function __fsc102273(__fsL102266){
toast("语音包文件不对")
}
function __fsc102275(__fsL102266){
try{var __fso102271=__fsc102269(__fsL102266);if(!__fso102271)__fso102271=__fsc102270(__fsL102266);if(__fso102271&&(__fso102271.__r||__fso102271.__b||__fso102271.__c))return __fso102271;}catch(__fse102272){__fsL102266.e=__fse102272;var __fso102274=__fsc102273(__fsL102266);if(__fso102274&&(__fso102274.__r||__fso102274.__b||__fso102274.__c))return __fso102274;}
__fsL102266.__up.input.value=""
}
function __fsd102268(Lup,__this,__args){var __fsL102266={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc102275];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102266);if(__o&&__o.__r)return __o.v}}
function __fsp102267(__fsL102266){return (function (){return __fsd102268(__fsL102266,this,arguments)})}
function __fsc102276(__fsL102266){
__fsL102266.file=(__fsL102266.input.files&&__fsL102266.input.files[0]);
if(!__fsL102266.file)return {__r:1,v:undefined};
__fsL102266.fr=(new FileReader());
void((__fsL102266.fr.onload = __fsp102267(__fsL102266)));
__fsL102266.fr.onerror=function(){toast("语音包读取失败");__fsL102266.input.value=""};
__fsL102266.fr.readAsText(__fsL102266.file)
}
window.importVoicePack=function (input){var __fsL102266={__this:this,__args:arguments};__fsL102266.input=input;var __hs=[__fsc102276];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102266);if(__o&&__o.__r)return __o.v}};
var VOICE_RECORD_CATS=[["welcome","欢迎"],["pay","收款"],["scan","扫码下单"],
 ["waiter","呼叫服务员"],["call","叫号"],["reserve","预订"],["stock","库存"],
 ["print","打印故障"],["custom","自定义"]];
function voiceRecordCatName(cat){
 var hit=VOICE_RECORD_CATS.filter(function(c){return c[0]===cat})[0];
 return hit?hit[1]:"自定义"}
function voiceRecordings(){
 var v=ensureVoiceCfg();
 if(!Array.isArray(v.recordings))v.recordings=[];
 return v.recordings}
function activeVoiceRecording(){
 var v=ensureVoiceCfg(),list=voiceRecordings();
 return list.filter(function(r){return r.id===v.activeRecordingId&&r.data})[0]||null}
function voiceRecordingPitchMul(rec){
 if(!rec||!rec.pitchHz)return 1;
 return Math.min(1.4,Math.max(0.7,rec.pitchHz/200))}
function voiceRecordingMeta(rec){
 var parts=[voiceRecordCatName(rec.cat)];
 if(rec.duration)parts.push(Math.round(rec.duration)+"秒");
 if(rec.size)parts.push(Math.max(1,Math.round(rec.size/1024))+"KB");
 if(rec.pitchHz)parts.push("音高 "+Math.round(rec.pitchHz)+"Hz");
 return parts.join(" · ")}
function voiceRecordingHtml(prefix){
 var v=ensureVoiceCfg(),list=voiceRecordings();
 var recording=window._voiceRecordingPrefix===prefix;
 return '<div class="voice-record"><div class="voice-record-head"><b>录音 · 上传语音</b>'
  +'<span class="voice-rec-status" data-voice-rec-status="'+prefix+'">'
  +(recording?"录音中 0:00 / 1:00":"")+'</span></div>'
  +'<div class="cols"><label class="f"><span>名称</span><input id="'+prefix+'-rec-name" placeholder="录音名称" aria-label="录音名称"></label>'
  +'<label class="f"><span>用途</span><select id="'+prefix+'-rec-cat" aria-label="录音用途">'
  +VOICE_RECORD_CATS.map(function(c){
     return '<option value="'+c[0]+'">'+c[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>触发句</span><input id="'+prefix+'-rec-trigger" placeholder="自定义时填，如：欢迎光临" aria-label="录音触发句"></label></div>'
  +'<div class="row">'
  +(recording
    ?'<button class="btn danger big" data-act="voice-rec-stop">停止录制</button>'
    :'<button class="btn pri big" data-act="voice-rec-start" data-prefix="'+prefix+'">开始录音</button>')
  +'<label class="btn teal big">上传语音<input type="file" accept="audio/*" style="display:none" data-voice-upload="'+prefix+'" onchange="voiceRecordingUpload(this)" aria-label="上传语音"></label>'
  +'</div>'
  +(list.length?'<div class="voice-record-list">'+list.map(function(rec){
     var active=v.activeRecordingId===rec.id;
     return '<div class="voice-record-item'+(active?" active":"")+'">'
      +'<input value="'+esc(rec.name||"录音")+'" aria-label="录音名称" onchange="updateVoiceRecording(\''+rec.id+'\',\'name\',this.value)">'
      +'<select aria-label="录音用途" onchange="updateVoiceRecording(\''+rec.id+'\',\'cat\',this.value)">'
      +VOICE_RECORD_CATS.map(function(c){
         return '<option value="'+c[0]+'"'+(rec.cat===c[0]?" selected":"")+">"+c[1]+"</option>"}).join("")
      +'</select>'
      +'<input value="'+esc(rec.trigger||"")+'" placeholder="触发句" aria-label="录音触发句" onchange="updateVoiceRecording(\''+rec.id+'\',\'trigger\',this.value)">'
      +'<div class="voice-record-actions"><span class="muted">'+esc(voiceRecordingMeta(rec))+'</span>'
      +'<label class="switch"><input type="checkbox" '+(rec.enabled===false?"":"checked")
      +' onchange="updateVoiceRecording(\''+rec.id+'\',\'enabled\',this.checked)">使用</label>'
      +'<button class="btn" data-act="voice-rec-play" data-id="'+rec.id+'">播放</button>'
      +'<button class="btn'+(active?" pri":"")+'" data-act="voice-rec-active" data-id="'+rec.id+'">'
      +(active?"小助手音色":"设为小助手音色")+'</button>'
      +'<label class="switch"><input type="checkbox" data-voice-export-rec data-voice-export="rec:'+rec.id+'"'
      +(voiceExportKeys().indexOf("rec:"+rec.id)>=0?" checked":"")
      +' onchange="toggleVoiceExport(this)">导出</label>'
      +'<button class="btn" onclick="exportVoiceRecording(\''+escJs(rec.id)+'\')">导出录音</button>'
      +'<button class="btn danger" data-act="voice-rec-del" data-id="'+rec.id+'">删除</button>'
      +'</div></div>'}).join("")+"</div>":"")
  +'</div>'}
function refreshVoiceRecordingUi(prefix){
 if(prefix==="av"&&document.getElementById("voicePanel"))aiServiceModal();
 else render();
 var meta=window._voiceRecMeta;
 if(meta&&window._voiceRecordingPrefix===prefix){
  var n=document.getElementById(prefix+"-rec-name"),
      c=document.getElementById(prefix+"-rec-cat"),
      t=document.getElementById(prefix+"-rec-trigger");
  if(n)n.value=meta.name||"";
  if(c)c.value=meta.cat||"welcome";
  if(t)t.value=meta.trigger||""}}
function voiceRecordingFormMeta(prefix,fallbackName){
 var n=document.getElementById(prefix+"-rec-name"),
     c=document.getElementById(prefix+"-rec-cat"),
     t=document.getElementById(prefix+"-rec-trigger");
 return{name:((n&&n.value.trim())||fallbackName||"录音"),
  cat:(c&&c.value)||"welcome",trigger:(t&&t.value.trim())||""}}
function __fsc102278(__fsL102277){
__fsL102277.AC=(window.AudioContext||window.webkitAudioContext);
if(!__fsL102277.AC){__fsL102277.done(0);return {__r:1,v:undefined};}
}
function __fsc102279(__fsL102277){
fetch(__fsL102277.dataUrl).then(function(r){return r.arrayBuffer()}).then(function(buf){
   var ctx=new __fsL102277.AC();
   return ctx.decodeAudioData(buf).then(function(audio){
    var ch=audio.getChannelData(0),sr=audio.sampleRate;
    var frame=Math.floor(sr*0.04),hop=Math.floor(sr*0.02),vals=[];
    for(__fsL102277.start=(0);__fsL102277.start+frame<ch.length&&vals.length<160;__fsL102277.start+=hop){
     var energy=0;
     for(__fsL102277.i=(0);__fsL102277.i<frame;__fsL102277.i++)energy+=ch[__fsL102277.start+__fsL102277.i]*ch[__fsL102277.start+__fsL102277.i];
     if(Math.sqrt(energy/frame)<0.012)continue;
     var minLag=Math.floor(sr/400),maxLag=Math.floor(sr/70),bestLag=0,best=0;
     for(__fsL102277.lag=(minLag);__fsL102277.lag<=maxLag;__fsL102277.lag++){
      var corr=0;
      for(__fsL102277.j=(0);__fsL102277.j<frame-__fsL102277.lag;__fsL102277.j+=2)corr+=ch[__fsL102277.start+__fsL102277.j]*ch[__fsL102277.start+__fsL102277.j+__fsL102277.lag];
      if(corr>best){best=corr;bestLag=__fsL102277.lag}}
     if(bestLag&&best>energy*0.28)vals.push(sr/bestLag)}
    try{ctx.close()}catch(e){}
    if(!vals.length){__fsL102277.done(0);return}
    vals.sort(function(a,b){return a-b});
    __fsL102277.done(vals[Math.floor(vals.length/2)])});
  }).catch(function(){__fsL102277.done(0)});
}
function __fsc102282(__fsL102277){
__fsL102277.done(0)
}
function __fsc102284(__fsL102277){
try{var __fso102280=__fsc102278(__fsL102277);if(!__fso102280)__fso102280=__fsc102279(__fsL102277);if(__fso102280&&(__fso102280.__r||__fso102280.__b||__fso102280.__c))return __fso102280;}catch(__fse102281){__fsL102277.e=__fse102281;var __fso102283=__fsc102282(__fsL102277);if(__fso102283&&(__fso102283.__r||__fso102283.__b||__fso102283.__c))return __fso102283;}
}
function analyzeVoicePitch(dataUrl,done){var __fsL102277={__this:this,__args:arguments};__fsL102277.dataUrl=dataUrl;__fsL102277.done=done;var __hs=[__fsc102284];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102277);if(__o&&__o.__r)return __o.v}}
function addVoiceRecording(meta,data,size,duration,prefix){
 if(!data){toast("没有录到声音");return false}
 if(data.length>2200000){toast("录音太大了，录短一点或选 1.5MB 以内的音频");return false}
 var list=voiceRecordings();
 var total=list.reduce(function(a,r){return a+String(r.data||"").length},0);
 if(total+data.length>10000000){toast("录音已存满，先删掉不用的录音");return false}
 var rec={id:uid("vr"),name:meta.name||"录音",cat:meta.cat||"welcome",
  trigger:meta.trigger||"",data:data,size:size||Math.round(data.length*0.75),
  duration:duration||0,enabled:true,pitchHz:0,createdAt:Date.now()};
 list.unshift(rec);
 var v=ensureVoiceCfg();v.activeRecordingId=rec.id;
 save();refreshVoiceRecordingUi(prefix);
 toast("已保存并设为小助手音色："+rec.name);
 playVoiceRecording(rec);
 analyzeVoicePitch(data,function(hz){
  if(hz){rec.pitchHz=Math.round(hz);save();refreshVoiceRecordingUi(prefix)}});
 return true}
window.updateVoiceRecording=function(id,field,value){
 var rec=voiceRecordings().filter(function(r){return r.id===id})[0];
 if(!rec)return;
 if(field==="name")rec.name=String(value||"").trim()||"录音";
 else if(field==="cat")rec.cat=value||"custom";
 else if(field==="trigger")rec.trigger=String(value||"").trim();
 else if(field==="enabled")rec.enabled=!!value;
 save();toast("录音已保存")};
window.voiceRecordingUpload=function(input){
 var prefix=input.getAttribute("data-voice-upload")||"vc";
 var file=input.files&&input.files[0];
 if(!file)return;
 if(file.size>1500000){toast("音频太大了，选 1.5MB 以内的");input.value="";return}
 var meta=voiceRecordingFormMeta(prefix,file.name.replace(/\.[^.]+$/,""));
 var url=URL.createObjectURL(file),probe=new Audio(url),duration=0,done=false;
 function finish(){
  if(done)return;done=true;
  try{URL.revokeObjectURL(url)}catch(e){}
  var fr=new FileReader();
  fr.onload=function(){addVoiceRecording(meta,fr.result,file.size,duration,prefix)};
  fr.onerror=function(){toast("上传语音读取失败")};
  fr.readAsDataURL(file)}
 probe.onloadedmetadata=function(){
  duration=isFinite(probe.duration)?probe.duration:0;finish()};
 probe.onerror=finish;
 setTimeout(finish,1200)};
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
function __fsc102286(__fsL102285){
__fsL102285.v=(S.settings.voice||(S.settings.voice={}));
if(__fsL102285.v.on===undefined)__fsL102285.v.on=true;
if(__fsL102285.v.volume===undefined)__fsL102285.v.volume=1;
if(__fsL102285.v.rate===undefined)__fsL102285.v.rate=0.92;
if(__fsL102285.v.pitch===undefined)__fsL102285.v.pitch=1;
if(!VOICE_TYPES[__fsL102285.v.type])__fsL102285.v.type="meadow";
if(!__fsL102285.v.lang)__fsL102285.v.lang="zh-CN";
if(__fsL102285.v.systemVoiceURI===undefined)__fsL102285.v.systemVoiceURI="";
if(__fsL102285.v.systemVoiceName===undefined)__fsL102285.v.systemVoiceName="";
if(__fsL102285.v.systemVoiceLang===undefined)__fsL102285.v.systemVoiceLang="";
if(!__fsL102285.v.customNames||typeof __fsL102285.v.customNames!=="object")__fsL102285.v.customNames={};
}
function __fsc102287(__fsL102285){
if(!__fsL102285.v.customCats||typeof __fsL102285.v.customCats!=="object")__fsL102285.v.customCats={};
if(!Array.isArray(__fsL102285.v.exportKeys))__fsL102285.v.exportKeys=[];
if(!Array.isArray(__fsL102285.v.recordings))__fsL102285.v.recordings=[];
if(__fsL102285.v.activeRecordingId===undefined)__fsL102285.v.activeRecordingId="";
if(!__fsL102285.v.events)__fsL102285.v.events={pay:true,scan:true,waiter:true,call:true,reserve:true,stock:true,print:true};
return {__r:1,v:(__fsL102285.v)};
}
function ensureVoiceCfg(){var __fsL102285={__this:this,__args:arguments};var __hs=[__fsc102286,__fsc102287];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102285);if(__o&&__o.__r)return __o.v}}
function voiceTypeName(k){return (VOICE_TYPES[k]||VOICE_TYPES.meadow).name}
function __fsc102289(__fsL102288){
__fsL102288.name=((__fsL102288.x.name||"")+" "+(__fsL102288.x.voiceURI||""));__fsL102288.lang=((__fsL102288.x.lang||"").toLowerCase());__fsL102288.want=(__fsL102288.wantLang.toLowerCase());__fsL102288.sc=(0);
if(__fsL102288.lang===__fsL102288.want)__fsL102288.sc+=120;else if(__fsL102288.lang.indexOf(__fsL102288.want.slice(0,2))===0)__fsL102288.sc+=70;else __fsL102288.sc-=60;
for(__fsL102288.i=(0);__fsL102288.i<__fsL102288.vt.prefer.length;__fsL102288.i++)if(__fsL102288.name.indexOf(__fsL102288.vt.prefer[__fsL102288.i])>=0){__fsL102288.sc+=110-__fsL102288.i*14;break}
if(/natural|neural/i.test(__fsL102288.name))__fsL102288.sc+=70;
if(/online/i.test(__fsL102288.name))__fsL102288.sc+=30;
if(/microsoft/i.test(__fsL102288.name))__fsL102288.sc+=15;
if(/premium|enhanced/i.test(__fsL102288.name))__fsL102288.sc+=10;
__fsL102288.isF=(VOICE_FEMALE_NAMES.some(function(k){return __fsL102288.name.indexOf(k)>=0})||/female|woman|女/i.test(__fsL102288.name));
}
function __fsc102290(__fsL102288){
__fsL102288.isM=(VOICE_MALE_NAMES.some(function(k){return __fsL102288.name.indexOf(k)>=0})||/\bmale\b|man|男/i.test(__fsL102288.name));
if(__fsL102288.vt.gender==="f"){if(__fsL102288.isF)__fsL102288.sc+=45;if(__fsL102288.isM)__fsL102288.sc-=120}
 else{if(__fsL102288.isM)__fsL102288.sc+=45;if(__fsL102288.isF)__fsL102288.sc-=120}
if(__fsL102288.x.localService)__fsL102288.sc+=4;
return {__r:1,v:(__fsL102288.sc)};
}
function voiceScore(x,vt,wantLang){var __fsL102288={__this:this,__args:arguments};__fsL102288.x=x;__fsL102288.vt=vt;__fsL102288.wantLang=wantLang;var __hs=[__fsc102289,__fsc102290];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL102288);if(__o&&__o.__r)return __o.v}}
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
