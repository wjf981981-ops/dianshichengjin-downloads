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
