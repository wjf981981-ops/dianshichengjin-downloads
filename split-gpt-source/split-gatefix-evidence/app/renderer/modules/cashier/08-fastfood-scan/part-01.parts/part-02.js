function voiceExportKeys(){var v=ensureVoiceCfg();
 if(!Array.isArray(v.exportKeys))v.exportKeys=[];return v.exportKeys}
function systemVoiceCategories(){
 var cats=["全部","客服小助手","外国语音","中文语音","录音 · 上传语音"],v=ensureVoiceCfg();
 Object.keys(v.customCats||{}).forEach(function(k){var c=v.customCats[k];
  if(c&&cats.indexOf(c)<0)cats.push(c)});
 voiceRecordings().forEach(function(r){var c=voiceRecordCatName(r.cat);
  if(cats.indexOf(c)<0)cats.push(c)});return cats}
function voiceRowHtml(key,label,cat,search,active,previewFn,useFn){
 var ek=encodeURIComponent(key);
 return '<div class="sys-voice-item'+(active?" active":"")+'" data-voice-row data-cat="'+esc(cat)+'" data-search="'+esc(search)+'">'
  +'<input type="checkbox" data-voice-export="'+esc(ek)+'" aria-label="勾选导出"'
  +(voiceExportKeys().indexOf(key)>=0?" checked":"")+' onchange="toggleVoiceExport(this)">'
  +'<div><div class="sys-voice-name">'+esc(label)+'</div><div class="sys-voice-cat">'+esc(cat)+'</div></div>'
  +'<input value="'+esc(voiceCustomName(key,""))+'" placeholder="自定义名称" aria-label="自定义名称" onchange="updateVoiceCustom(\''+esc(ek)+'\',\'name\',this.value)">'
  +'<input value="'+esc(voiceCustomCat(key,""))+'" placeholder="自定义分类" aria-label="自定义分类" onchange="updateVoiceCustom(\''+esc(ek)+'\',\'cat\',this.value)">'
  +'<div class="voice-record-actions"><button class="btn" onclick="'+previewFn+'">试听</button>'
  +'<button class="btn'+(active?" pri":"")+'" onclick="'+useFn+'">'+(active?"使用中":"使用")+'</button></div></div>'}
function systemVoicePickerHtml(prefix){
 var v=ensureVoiceCfg(),vs=sortedSystemVoices();
 var foreign=vs.filter(function(x){return String(x.lang||"").toLowerCase().indexOf("zh")!==0}).length;
 var mCat=voiceCustomCat("meadow","客服小助手");
 var h='<div class="sys-voice" id="'+prefix+'-sys-voice"><div class="sys-voice-head">'
  +'<b>电脑全部语音（外国语音）</b><span class="muted">'
  +(vs.length?("共 "+vs.length+" 个 · 外国语音 "+foreign+" 个"):"正在读取电脑语音…")+'</span></div>'
  +'<div class="sys-voice-tools">'
  +'<input type="search" placeholder="搜语音名字、语言或分类" aria-label="搜语音" oninput="filterSystemVoiceRows(\''+escJs(prefix)+'\',this.value)">'
  +'<select aria-label="语音分类" onchange="filterSystemVoiceCat(\''+escJs(prefix)+'\',this.value)">'
  +systemVoiceCategories().map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>'}).join("")+'</select>'
  +'<button class="btn" onclick="selectVoiceExportAll(\''+escJs(prefix)+'\',true)">全选导出</button>'
  +'<button class="btn" onclick="selectVoiceExportAll(\''+escJs(prefix)+'\',false)">全不选</button>'
  +'<button class="btn" onclick="selectVoiceExportForeign(\''+escJs(prefix)+'\')">只选外国语音</button>'
  +'<button class="btn pri" onclick="exportSelectedVoices()">导出选中语音</button>'
  +'<label class="btn teal">导入语音包<input type="file" accept=".json,application/json" style="display:none" onchange="importVoicePack(this)" aria-label="导入语音包"></label></div>'
  +'<div class="sys-voice-list">'
  +voiceRowHtml("meadow",voiceCustomName("meadow",VOICE_TYPES.meadow.name),mCat,
    (voiceCustomName("meadow",VOICE_TYPES.meadow.name)+" 客服小助手 "+mCat).toLowerCase(),
    !(v.systemVoiceURI||v.systemVoiceName),"previewMeadowVoice()","selectMeadowVoice()");
 if(!window.speechSynthesis)h+='<div class="muted">此设备没有系统语音</div>';
 else if(!vs.length)h+='<div class="muted">正在读取电脑语音…</div>';
 else h+=vs.map(function(x){var k=systemVoiceKey(x),cat=voiceCustomCat(k,systemVoiceDefaultCat(x));
   var ek=encodeURIComponent(k);
   return voiceRowHtml(k,systemVoiceLabel(x),cat,
    ((x.name||"")+" "+voiceCustomName(k,"")+" "+cat+" "+(x.lang||"")+" "+voiceLangName(x.lang)).toLowerCase(),
    (v.systemVoiceURI||v.systemVoiceName)&&savedSystemVoiceKey(v)===k,
    "previewSystemVoice('"+ek+"')","selectSystemVoiceKey('"+ek+"')")}).join("");
 return h+"</div></div>"}
function refreshSystemVoicePickers(){
 ["vc","av"].forEach(function(prefix){var box=document.getElementById(prefix+"-sys-voice");
  if(box)box.outerHTML=systemVoicePickerHtml(prefix)});
 var now=document.getElementById("voiceNow");if(now)now.textContent=voiceNowText()}
window.filterSystemVoiceRows=function(prefix,q){q=String(q||"").trim().toLowerCase();
 var box=document.getElementById(prefix+"-sys-voice");if(!box)return;
 box.querySelectorAll("[data-voice-row]").forEach(function(r){
  r.style.display=(!q||(r.getAttribute("data-search")||"").indexOf(q)>=0)?"":"none"})};
window.filterSystemVoiceCat=function(prefix,cat){
 var box=document.getElementById(prefix+"-sys-voice");if(!box)return;
 box.querySelectorAll("[data-voice-row]").forEach(function(r){
  r.style.display=(cat==="全部"||r.getAttribute("data-cat")===cat)?"":"none"})};
window.updateVoiceCustom=function(ek,field,value){
 var key=ek;try{key=decodeURIComponent(ek)}catch(e){}
 var v=ensureVoiceCfg(),val=String(value||"").trim();
 if(field==="name"){if(val)v.customNames[key]=val;else delete v.customNames[key]}
 else{if(val)v.customCats[key]=val;else delete v.customCats[key]}
 save();refreshSystemVoicePickers();toast("语音已保存")};
window.toggleVoiceExport=function(box){
 var key=box.getAttribute("data-voice-export")||"";
 try{key=decodeURIComponent(key)}catch(e){}
 var keys=voiceExportKeys(),i=keys.indexOf(key);
 if(box.checked&&i<0)keys.push(key);
 if(!box.checked&&i>=0)keys.splice(i,1);save()};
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
window.exportSelectedVoices=function(){
 var keys=voiceExportKeys().slice();
 if(!keys.length){toast("先勾选要导出的语音");return}
 var vs=sortedSystemVoices(),voices=[],recordings=[];
 keys.forEach(function(key){
  if(key==="meadow"){voices.push({key:"meadow",kind:"preset",
   customName:voiceCustomName("meadow",""),category:voiceCustomCat("meadow","客服小助手"),
   name:VOICE_TYPES.meadow.name,voiceURI:"",lang:"zh-CN"});return}
  if(key.indexOf("rec:")===0){
   var rec=voiceRecordings().filter(function(r){return r.id===key.slice(4)})[0];
   if(rec)recordings.push({id:rec.id,name:rec.name,cat:rec.cat,
    category:voiceRecordCatName(rec.cat),trigger:rec.trigger||"",data:rec.data,
    size:rec.size||0,duration:rec.duration||0,pitchHz:rec.pitchHz||0,
    enabled:rec.enabled!==false});return}
  var x=vs.filter(function(y){return systemVoiceKey(y)===key})[0];
  if(x)voices.push({key:key,kind:"system",customName:voiceCustomName(key,""),
   category:voiceCustomCat(key,systemVoiceDefaultCat(x)),name:x.name||"",
   voiceURI:x.voiceURI||"",lang:x.lang||"",localService:!!x.localService});
  else{var parts=key.split("\u0001");
   voices.push({key:key,kind:"system",customName:voiceCustomName(key,""),
    category:voiceCustomCat(key,"外国语音"),name:parts[1]||"",
    voiceURI:parts[0]||"",lang:parts[2]||"",localService:false})}});
 var pack={app:"点石成金",kind:"voice-pack",version:1,
  exportedAt:new Date().toISOString(),voices:voices,recordings:recordings};
 voiceDownload("点食成金语音包.json",
  new Blob([JSON.stringify(pack,null,2)],{type:"application/json"}));
 toast("已导出 "+(voices.length+recordings.length)+" 个语音")};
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
window.importVoicePack=function(input){
 var file=input.files&&input.files[0];if(!file)return;
 var fr=new FileReader();
 fr.onload=function(){try{
   var pack=JSON.parse(String(fr.result||""));
   if(!pack||pack.kind!=="voice-pack")throw new Error("bad");
   var v=ensureVoiceCfg(),n=0;
   (pack.voices||[]).forEach(function(x){if(!x||!x.key)return;
    if(x.customName)v.customNames[x.key]=x.customName;
    if(x.category)v.customCats[x.key]=x.category;n++});
   (pack.recordings||[]).forEach(function(r){if(!r||!r.data)return;
    var exists=voiceRecordings().some(function(y){return y.id===r.id});
    voiceRecordings().unshift({id:exists?uid("vr"):(r.id||uid("vr")),
     name:r.name||"录音",cat:r.cat||"custom",trigger:r.trigger||"",data:r.data,
     size:r.size||0,duration:r.duration||0,enabled:r.enabled!==false,
     pitchHz:r.pitchHz||0,createdAt:Date.now()});n++});
   save();refreshSystemVoicePickers();
   if(document.getElementById("voicePanel"))aiServiceModal();else render();
   toast("已导入 "+n+" 个语音");
  }catch(e){toast("语音包文件不对")}input.value=""};
 fr.onerror=function(){toast("语音包读取失败");input.value=""};
 fr.readAsText(file)};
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
function analyzeVoicePitch(dataUrl,done){
 try{
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){done(0);return}
  fetch(dataUrl).then(function(r){return r.arrayBuffer()}).then(function(buf){
   var ctx=new AC();
   return ctx.decodeAudioData(buf).then(function(audio){
    var ch=audio.getChannelData(0),sr=audio.sampleRate;
    var frame=Math.floor(sr*0.04),hop=Math.floor(sr*0.02),vals=[];
    for(var start=0;start+frame<ch.length&&vals.length<160;start+=hop){
     var energy=0;
     for(var i=0;i<frame;i++)energy+=ch[start+i]*ch[start+i];
     if(Math.sqrt(energy/frame)<0.012)continue;
     var minLag=Math.floor(sr/400),maxLag=Math.floor(sr/70),bestLag=0,best=0;
     for(var lag=minLag;lag<=maxLag;lag++){
      var corr=0;
      for(var j=0;j<frame-lag;j+=2)corr+=ch[start+j]*ch[start+j+lag];
      if(corr>best){best=corr;bestLag=lag}}
     if(bestLag&&best>energy*0.28)vals.push(sr/bestLag)}
    try{ctx.close()}catch(e){}
    if(!vals.length){done(0);return}
    vals.sort(function(a,b){return a-b});
    done(vals[Math.floor(vals.length/2)])});
  }).catch(function(){done(0)});
 }catch(e){done(0)}}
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
