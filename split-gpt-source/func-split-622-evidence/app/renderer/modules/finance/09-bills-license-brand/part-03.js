/* split-deep2: modules/finance/09-bills-license-brand.js 第1587-2087行 (part 3/3), 须按 loader 顺序加载, 函数体逐字未改 */
function bossChatHtml(){
 var hist=window._bossChat||[];
 var llm=false;
 try{llm=!!localStorage.getItem("dscj_ai_llm")}catch(e){}
 return '<div class="card" id="bossChat" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">问老板AI管家</h3>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">'
  +["今天营收怎么样","毛利低的菜有哪些","会员复购怎么样",
    "库存要补什么","最近有什么异常"].map(function(q){
     return '<button class="btn" data-act="boss-ask" data-v="'
      +q+'">'+q+"</button>"}).join("")+"</div>"
  +'<div id="bossChatLog" style="max-height:320px;overflow-y:auto">'
  +(hist.length?hist.map(function(m){
     return '<div style="margin:8px 0;text-align:'
      +(m.me?"right":"left")+'"><span style="display:inline-block;'
      +'padding:10px 14px;border-radius:12px;max-width:85%;'
      +(m.me?"background:#a97c3f;color:#fff"
        :"background:rgba(185,138,69,.16)")+'">'
      +esc(m.text)+"</span></div>"}).join("")
    :"")
  +'</div><div class="row" style="gap:8px;margin-top:10px">'
  +'<input id="boss-ask-input" placeholder="问经营问题，如：今天营收怎么样" '
  +'style="flex:1" onkeydown="if(event.key===\'Enter\')'
  +'document.querySelector(\'[data-act=boss-ask-send]\').click()">'
  +'<button class="btn" data-act="boss-voice">语音问</button>'
  +'<button class="btn pri big" data-act="boss-ask-send">发送</button></div>'
  +'<p class="muted" style="margin-top:8px">'
  +(llm?"已配置大模型":"")
  +"</p></div>"}
function bossAnswer(q){
 var a=bossAnalysis();
 if(/营收|营业额|收入|赚/.test(q))
  return "本期营收 "+money(a.rev)+"，订单 "+a.orders
   +" 单，客单价 "+money(a.avg)+"，较上期 "
   +(a.change>=0?"涨 ":"跌 ")+Math.abs(a.change).toFixed(1)
   +"%；毛利额 "+money(a.profit)+"，综合毛利率 "
   +a.margin.toFixed(1)+"%。";
 if(/毛利|利润|成本/.test(q)){
  var low=a.dishes.filter(function(d){return d.margin<55})
   .slice(0,3);
  return "综合毛利率 "+a.margin.toFixed(1)+"%，毛利额 "
   +money(a.profit)+"。"
   +(low.length?"毛利偏低："+low.map(function(d){
      return d.name+" "+d.margin.toFixed(0)+"%"}).join("、")
      +"，建议核成本卡或调价。":"暂无明显低毛利菜。")}
 if(/会员|复购/.test(q))
  return "会员 "+a.memberCount+" 人，本期新增 "
   +a.newMembers+" 人，会员订单 "+a.memberBills
   +" 单，复购率 "+a.repeatRate.toFixed(0)+"%。"
   +(a.repeatRate<20?"复购偏低，可做会员日/券活动。":"");
 if(/库存|补货|原料/.test(q))
  return a.lowStock.length
   ?"低库存 "+a.lowStock.length+" 项："
    +a.lowStock.slice(0,8).map(function(i){
      return i.name+"剩"+i.qty+i.unit}).join("、")+"，建议补货。"
   :"库存暂无低库存预警。";
 if(/异常|问题|预警/.test(q))
  return bossWarnings(a).map(function(w){
   return w[0]+"："+w[1]}).join("；")+"。";
 if(/菜|卖|销/.test(q)){
  var top=a.dishes.slice(0,3);
  return top.length?"卖得最好："+top.map(function(d){
    return d.name+" "+d.qty+"份 "+money(d.rev)}).join("、")+"。"
   :"本期暂无菜品销售数据。"}
 return "本期营收 "+money(a.rev)+"，毛利率 "
  +a.margin.toFixed(1)+"%，会员 "+a.memberCount
  +" 人，低库存 "+a.lowStock.length
  +" 项。可以问我营收、毛利、会员、库存、异常。"}
function __fsc4205(L){
L.st=(bossStatus());L.a=(bossAnalysis());
L.head=('<div class="row" style="margin-bottom:14px"><button class="btn" data-act="go" data-v="smart">← 返回智能中心</button></div>'
  +'<div class="hero hero-row" style="margin-bottom:14px"><div class="h-store">'+esc(S.store.name)
  +(L.st.state==="trial"?' <span style="font-size:14px">试用剩 '+L.st.daysLeft+' 天</span>':"")+'</div>'
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+money(L.a.rev)+'</div><div class="l">本期营收</div></div>'
  +'<div><div class="v">'+(L.a.change>=0?"+":"")+L.a.change.toFixed(1)+'%</div><div class="l">较上期</div></div>'
  +'<div><div class="v">'+L.a.margin.toFixed(1)+'%</div><div class="l">综合毛利率</div></div>'
  +'<div><div class="v">'+L.a.orders+' 单</div><div class="l">订单 · 客单 '+money(L.a.avg)+'</div></div>'
  +"</div></div>");
if(L.st.state==="locked"){
  return {__r:1,v:(L.head+bossChatHtml()+'<div class="card paywall"><h3 style="font-size:20px">解锁老板AI管家</h3>'
   +''
   +'<div class="pw-price">'+S.bossAI.price+'<span style="font-size:16px;color:var(--muted)"> / '+esc(S.bossAI.period)+"</span></div>"
   +'<div class="row" style="justify-content:center;margin-top:20px">'
   +(S.bossAI.trialStart?"":'<button class="btn teal big" data-act="boss-trial">免费试用 '+S.bossAI.trialDays+" 天</button>")
   +'<button class="btn pri big" data-act="boss-pay">立即付费解锁</button></div>'
   +(S.bossAI.trialStart?'<p class="muted">试用已结束</p>':"")
   +'</div><div class="blurred" aria-hidden="true">'+bossReport(L.a)+"</div>")}}
L.h=(L.head+'<div class="tabs">'+[[1,"今日"],[7,"近7天"],[30,"近30天"],[365,"全部"]].map(function(r){
   return '<button data-act="ana-range" data-v="'+r[0]+'" class="'+(anaRange===r[0]?"on":"")+'">'+r[1]+"</button>"}).join("")
  +(L.st.state==="trial"?'<button class="btn pri" data-act="boss-pay" style="margin-left:auto">试用剩 '+L.st.daysLeft+" 天 · 付费解锁 "+S.bossAI.price+"/"+esc(S.bossAI.period)+"</button>":"")
  +"</div>");
return {__r:1,v:(L.h+bossChatHtml()+bossReport(L.a))}
}
function vBoss(){var L={__this:this,__args:arguments};var __hs=[__fsc4205];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function bossReport(a){
 var maxTrend=Math.max.apply(null,a.trend.map(function(t){return t.rev}).concat([1]));
 var h='<div class="card"><h3>营收趋势</h3><div class="trend">'
  +a.trend.map(function(t){return "<div><span class='tv'>"+(t.rev?Math.round(t.rev):"")
    +"</span><div class='tb' style='height:"+Math.max(3,t.rev/maxTrend*100)+"%'></div>"
    +"<span class='tl'>"+t.d+"</span></div>"}).join("")+"</div>"
  +'<p class="muted">本期营收 <b>'+money(a.rev)+'</b>，上期 '+money(a.prevRev)
  +'，<span class="'+(a.change>=0?"up":"down")+'">'+(a.change>=0?"涨 ":"跌 ")+Math.abs(a.change).toFixed(1)+"%</span>"
  +"；订单 "+a.orders+" 单，客单价 "+money(a.avg)+"，毛利额 "+money(a.profit)+"</p></div>";
 h+='<div class="cols"><div class="card"><h3>菜品毛利排行</h3>'
  +(a.dishes.length?'<table><tr><th>菜品</th><th>销量</th><th>营收</th><th>毛利率</th><th>判断</th></tr>'
    +a.dishes.slice(0,10).map(function(d){
      var tag=d.margin>=70?"利润菜":d.margin<50?"低毛利":"健康";
      return "<tr><td>"+esc(d.name)+"</td><td>"+d.qty+"</td><td class='money'>"+money(d.rev)
       +"</td><td>"+d.margin.toFixed(0)+'%</td><td><span class="badge '
       +(d.margin>=70?"b-free":d.margin<50?"b-busy":"b-res")+'">'+tag+"</span></td></tr>"}).join("")
    +"</table>":'<div class="muted">暂无订单</div>')
  +"</div>";
 var maxHour=Math.max.apply(null,a.hourList.map(function(x){return x.n}).concat([1]));
 h+='<div class="card"><h3>客流时段</h3>'
  +(a.hourList.length?a.hourList.map(function(x){
     return '<div class="bar-row"><span class="bl">'+x.h+':00</span><div class="bar" style="width:'
      +Math.max(4,x.n/maxHour*52)+'%"></div><b>'+x.n+" 单 · "+money(x.rev)+"</b></div>"}).join("")
    +'<p class="muted">高峰时段 '+(a.peak?a.peak.h+":00":"—")+"</p>"
    :'<div class="muted">暂无数据</div>')+"</div></div>";
 h+='<div class="kpi">'
  +'<div class="card"><div class="l">会员总数</div><div class="v">'+a.memberCount+' 人</div></div>'
  +'<div class="card"><div class="l">本周期新增会员</div><div class="v">'+a.newMembers+' 人</div></div>'
  +'<div class="card"><div class="l">会员复购率</div><div class="v">'+a.repeatRate.toFixed(0)+'%</div></div>'
  +'<div class="card"><div class="l">会员订单占比</div><div class="v">'
  +(a.orders?(a.memberBills/a.orders*100).toFixed(0):0)+'%</div></div></div>';
 h+='<div class="cols"><div class="card"><h3>库存损耗</h3>'
  +(a.lossItems.length?'<table><tr><th>原料</th><th>累计损耗</th><th>损耗率</th></tr>'
    +a.lossItems.map(function(i){return "<tr><td>"+esc(i.name)+"</td><td>"+i.loss+" "+esc(i.unit)
      +"</td><td>"+i.rate.toFixed(1)+"%</td></tr>"}).join("")+"</table>"
    :'<div class="muted">暂无损耗登记</div>')
  +(a.lowStock.length?'<p class="muted">低库存：'+a.lowStock.map(function(i){
     return esc(i.name)+"剩"+i.qty+i.unit}).join("、")+"</p>":"")+"</div>";
 h+='<div class="card"><h3>异常预警</h3>'
  +bossWarnings(a).map(function(w){
    return '<div class="warn-item"><span class="badge '+(w[0]==="中"?"b-busy":"b-res")+'"'
     +(w[0]==="高"?' style="background:rgba(201,59,50,.12);color:#c93b32"':"")
     +">"+w[0]+"</span><div>"+esc(w[1])+"</div></div>"}).join("")+"</div></div>";
 h+=bossAdviceHtml(a);
 return h}

/* ===== G 远程维护：诊断包预览确认 + 整桌面截图流 + 分开授权控制 =====
   脱敏白名单组装：只读计数/版本/外观参数，绝不读会员/密码/密钥/token/日志原文。 */
var _errBuf=[];
function rmClean(s){return String(s==null?"":s).slice(0,600)
 .replace(/1[3-9]\d{9}/g,"1***").replace(/\d{12,}/g,"***")
 .replace(/(token|secret|key|password|passwd|pwd)["'\s:=]+[^\s"',}]+/gi,"$1=***")
 .replace(/([?&][^=&#]+)=[^&#\s]+/g,"$1=***").slice(0,300)}
window.addEventListener("error",function(e){_errBuf.push({t:Date.now(),type:"error",
 msg:rmClean(e.message),src:rmClean(String(e.filename||"").split("/").pop()+":"+(e.lineno||""))});
 if(_errBuf.length>50)_errBuf.shift()});
window.addEventListener("unhandledrejection",function(e){_errBuf.push({t:Date.now(),
 type:"rejection",msg:rmClean(e.reason&&e.reason.message||e.reason),src:""});
 if(_errBuf.length>50)_errBuf.shift()});
var RM={diagShot:null,diagDisplays:[],diagDisplayId:"",diagNo:"",diagList:null,
 session:null,control:false,batchAllow:false,minutes:10,intervalMs:2500,
 frameTimer:null,hbTimer:null,ctlTimer:null,tickTimer:null,frameBusy:false,
 seq:0,lastCtlSeq:0,bytes:0,fail:0,lockUntil:0,log:[],display:null,
 webStream:null,webVideo:null,startedAt:0,expiresAt:0};
function rmIsPC(){return !!window.dscjRemote}
function rmRole(){var a=cloudAccount();return a?a.role:""}
function rmCanShare(){return ["store","group","platform_admin","sub_admin"].indexOf(rmRole())>=0}
function rmLog(t){RM.log.unshift({t:new Date().toLocaleTimeString("zh-CN",{hour12:false}),text:String(t).slice(0,160)});
 if(RM.log.length>80)RM.log.pop();
 var el=document.getElementById("rmLog");if(el)el.innerHTML=rmLogHtml()}
function rmLogHtml(){return RM.log.length?RM.log.map(function(x){
 return '<div class="row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line)"><span>'+esc(x.text)+'</span><small class="muted">'+esc(x.t)+"</small></div>"}).join("")
 :'<p class="muted">暂无记录</p>'}
function __fsp103630(__fsL103629){return (String(window.__APP_VERSION__||""))}
function __fsp103631(__fsL103629){return (navigator.language||"")}
function __fsp103632(__fsL103629){return (String(__fsL103629.note||"").slice(0,500))}
function __fsp103633(__fsL103629){return ({name:(S.store&&S.store.name)||"",mode:(S.store&&S.store.mode)||""})}
function __fsp103634(__fsL103629){return ({screen:screen.width+"x"+screen.height,window:innerWidth+"x"+innerHeight,
   dpr:window.devicePixelRatio||1,online:!!navigator.onLine,
   cpu_threads:navigator.hardwareConcurrency||0,os:/Windows/i.test(navigator.userAgent)?"Windows":
    (/Android/i.test(navigator.userAgent)?"Android":(/Mac|iPad|iPhone/i.test(navigator.userAgent)?"Apple":"其他")),
   tz:((Intl.DateTimeFormat().resolvedOptions()||{}).timeZone)||""})}
function __fsp103635(__fsL103629){return ({primary:__fsL103629.th.primary||"",accent:__fsL103629.th.accent||"",side:__fsL103629.th.side||"",bg:__fsL103629.th.bg||"",
   radius:__fsL103629.th.radius||0,fontsize:__fsL103629.th.fontsize||0,shape:__fsL103629.th.shape||"",
   bg_opacity:__fsL103629.th.bgOpacity==null?"":__fsL103629.th.bgOpacity,bg_blur:__fsL103629.th.bgBlur||0,
   bg_image:__fsL103629.th.bgImage?"有":"无"})}
function __fsp103636(__fsL103629){return ({tables:__fsL103629.n(S.tables),dishes:__fsL103629.n(S.dishes),bills:__fsL103629.n(S.bills),members:__fsL103629.n(S.members),
   printers:__fsL103629.n(S.printers),
   printers_on:Array.isArray(S.printers)?S.printers.filter(function(p){return p&&(p.on||p.online)}).length:0,
   disabled:Array.isArray(__fsL103629.cs.disabledModules)?__fsL103629.cs.disabledModules.slice(0,30):[],
   cloud_logged_in:!!cloudToken()})}
function __fsc103637(__fsL103629){
__fsL103629.th=((S&&S.theme)||{});__fsL103629.cs=({});
try{__fsL103629.cs=currentStore()||{}}catch(e){}
__fsL103629.n=(function(a){return Array.isArray(a)?a.length:0});
return {__r:1,v:(({platform:(rmIsPC()?"pc-electron":(/Android/i.test(navigator.userAgent)?"android":
   (/iPad|iPhone/i.test(navigator.userAgent)?"ipad":"web"))),app_version:(APP_VERSION),shell_version:__fsp103630(__fsL103629),view:(view),lang:__fsp103631(__fsL103629),note:__fsp103632(__fsL103629),store:__fsp103633(__fsL103629),system:__fsp103634(__fsL103629),appearance:__fsp103635(__fsL103629),modules:__fsp103636(__fsL103629),errors:(_errBuf.slice(-20).map(function(e){return{t:e.t,type:e.type,msg:rmClean(e.msg),src:rmClean(e.src)}}))}))};
}
function rmPayload(note){var __fsL103629={__this:this,__args:arguments};__fsL103629.note=note;var __hs=[__fsc103637];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103629);if(__o&&__o.__r)return __o.v}}
function rmCompress(dataUrl,maxW,q){return new Promise(function(res,rej){
 var img=new Image();img.onload=function(){try{
  var sc=Math.min(1,maxW/img.naturalWidth),c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(img.naturalWidth*sc));
  c.height=Math.max(1,Math.round(img.naturalHeight*sc));
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);
  res({img:c.toDataURL("image/jpeg",q||0.62),w:c.width,h:c.height})}catch(e){rej(e)}};
 img.onerror=rej;img.src=dataUrl})}
function __fsc103639(__fsL103638){
if(window.dscjRemote&&dscjRemote.captureAll){
  return {__r:1,v:(dscjRemote.captureAll().then(function(r){
   if(!r||!r.ok||!r.displays||!r.displays.length)throw new Error((r&&r.msg)||"没拿到屏幕");
   RM.diagDisplays=r.displays;
   var d=r.displays.filter(function(x){return String(x.id)===String(RM.diagDisplayId)})[0]
     ||r.displays.filter(function(x){return x.primary})[0]||r.displays[0];
   RM.diagDisplayId=String(d.id);RM.display=d;
   if(window.dscjRemote.shareSource)dscjRemote.shareSource(d.sourceId||"");
   return rmCompress(d.dataUrl,1600,0.62).then(function(f){f.display=d;return f})}))};}
}
function __fsc103640(__fsL103638){
if(window.dscjTools&&dscjTools.capture){
  return {__r:1,v:(dscjTools.capture().then(function(r){
   if(!r||!r.ok)throw new Error((r&&r.msg)||"没拿到屏幕");
   RM.display={id:"main",primary:true,bounds:{x:0,y:0,width:screen.width,height:screen.height},
     scaleFactor:window.devicePixelRatio||1};
   return rmCompress(r.dataUrl,1600,0.62)}))};}
}
function __fsc103641(__fsL103638){
if(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia&&!/Android|iPad|iPhone/i.test(navigator.userAgent)){
  return {__r:1,v:(navigator.mediaDevices.getDisplayMedia({video:true,audio:false}).then(function(st){
   var v=document.createElement("video");v.muted=true;v.srcObject=st;
   return v.play().then(function(){return new Promise(function(res){
    setTimeout(function(){var c=document.createElement("canvas");
     var sc=Math.min(1,1600/(v.videoWidth||1600));
     c.width=Math.round((v.videoWidth||1280)*sc);c.height=Math.round((v.videoHeight||720)*sc);
     c.getContext("2d").drawImage(v,0,0,c.width,c.height);
     st.getTracks().forEach(function(t){t.stop()});
     RM.display={id:"web",primary:true,bounds:{x:0,y:0,width:c.width,height:c.height},scaleFactor:1};
     res({img:c.toDataURL("image/jpeg",0.62),w:c.width,h:c.height})},350)})})}))};}
return {__r:1,v:(Promise.reject(new Error("unsupported")))};
}
function rmCaptureDesktop(){var __fsL103638={__this:this,__args:arguments};var __hs=[__fsc103639,__fsc103640,__fsc103641];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103638);if(__o&&__o.__r)return __o.v}}
function __fsc4204(L){
L.logged=(!!cloudToken());L.sharing=(!!RM.session);L.locked=(Date.now()<RM.lockUntil);
L.dis=(RM.diagDisplays.map(function(d,i){
  return '<option value="'+esc(String(d.id))+'"'+(String(d.id)===String(RM.diagDisplayId)?" selected":"")
   +">"+(d.primary?"主屏":"屏幕"+(i+1))+" "+d.bounds.width+"×"+d.bounds.height+"</option>"}).join(""));
L.h=('<div class="sec-title"><b>远程维护</b></div>');
L.h+=cloudLoginHtml();
L.h+='<div class="card"><h3>发送诊断包</h3>'
  +'<textarea id="rmNote" rows="2" maxlength="500" placeholder="问题描述（可空）" style="width:100%;box-sizing:border-box"></textarea>'
  +(L.dis?'<div class="row" style="margin-top:10px"><select id="rmDisplaySel">'+L.dis+"</select></div>":"")
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:10px">'
  +'<button class="btn pri big" data-ract="diag-preview"'+(L.logged?"":" disabled")+'>生成并预览</button>'
  +(RM.diagNo?'<span>诊断编号 <b style="font-size:22px">'+esc(RM.diagNo)+'</b></span>'
    +'<button class="btn" data-ract="diag-copy">复制编号</button>':"")
  +'</div><div id="rmDiagList" style="margin-top:10px">'+rmDiagListHtml()+"</div></div>";
L.h+='<div class="card"><h3>共享桌面（观看）</h3>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;align-items:center">'
  +'<select id="rmInterval"'+(L.sharing?" disabled":"")+">"
  +[[2000,"2 秒一帧"],[2500,"2.5 秒一帧"],[3000,"3 秒一帧"],[5000,"5 秒一帧"]].map(function(x){
    return '<option value="'+x[0]+'"'+(RM.intervalMs===x[0]?" selected":"")+">"+x[1]+"</option>"}).join("")
  +'</select><label><input type="checkbox" id="rmBatchAllow"'+(RM.batchAllow?" checked":"")+(L.sharing?" disabled":"")+'> 接收修复指令</label></div>'
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:10px">'
  +(L.sharing
    ?'<span><b>正在共享</b> 编号 '+esc(RM.session.diag_no)
     +' · 已传约 '+(RM.bytes/1048576).toFixed(1)+' MB</span>'
     +'<button class="btn danger big" data-ract="share-stop">停止共享</button>'
    :'<button class="btn pri big" data-ract="share-start"'+(L.logged&&!L.locked?"":" disabled")+">开始共享</button>"
     +(L.locked?'<span class="muted">紧急停止锁定中，稍后再开</span>':"")
     +(!rmCanShare()&&L.logged?'<span class="muted">共享需老板账号授权</span>':""))
  +"</div></div>";
L.h+='<div class="card"><h3>允许操作（鼠标键盘）</h3><div class="row" style="flex-wrap:wrap;gap:10px">'
  +(RM.control
    ?'<span><b>客服可操作</b></span><button class="btn danger big" data-ract="control-off">停止操作</button>'
    :'<button class="btn pri big" data-ract="control-on"'+(L.sharing&&rmIsPC()?"":" disabled")+">允许客服操作</button>"
     +(!rmIsPC()?'<span class="muted">此设备只能观看，不能被操作</span>':""))
  +'</div></div>';
L.h+='<div class="card"><h3>客服操作记录</h3><div id="rmLog">'+rmLogHtml()+"</div></div>";
return {__r:1,v:(L.h)}
}
function vRemote(){var L={__this:this,__args:arguments};var __hs=[__fsc4204];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function rmDiagListHtml(){if(!RM.diagList)return "";
 if(!RM.diagList.length)return '<p class="muted">还没有发过诊断包</p>';
 return RM.diagList.map(function(d){
  return '<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)">'
   +"<span><b>"+esc(d.diag_no)+"</b> "+esc(new Date(d.created_at*1000).toLocaleString("zh-CN",{hour12:false}))+"</span>"
   +'<button class="btn" data-ract="diag-del" data-id="'+esc(d.id)+'">删除</button></div>'}).join("")}
function rmRemainText(){var s=Math.max(0,Math.round((RM.expiresAt-Date.now())/1000));
 return Math.floor(s/60)+":"+("0"+(s%60)).slice(-2)}
function rmDiagPreview(){
 if(!cloudToken()){toast("先云端登录");return}
 var note=(document.getElementById("rmNote")||{}).value||"";
 var sel=document.getElementById("rmDisplaySel");if(sel)RM.diagDisplayId=sel.value;
 toast("正在截取整个桌面…");
 rmCaptureDesktop().then(function(f){RM.diagShot=f;rmDiagShowPreview(note,f)})
 .catch(function(e){
  if(String(e&&e.message)==="unsupported"){RM.diagShot=null;rmDiagShowPreview(note,null)}
  else toast("截图失败："+(e&&e.message||e))})}
function rmDiagShowPreview(note,f){
 var p=rmPayload(note);
 var rows=[["版本",p.app_version+(p.shell_version?" / 壳 "+p.shell_version:"")],
  ["平台",p.platform],["当前页面",p.view],
  ["桌台/菜品/账单/会员计数",p.modules.tables+"/"+p.modules.dishes+"/"+p.modules.bills+"/"+p.modules.members],
  ["打印机",p.modules.printers+" 台，在线 "+p.modules.printers_on],
  ["错误记录",p.errors.length+" 条（已脱敏）"],
  ["截图",f?("整桌面 "+f.w+"×"+f.h):"此设备不支持整屏截图，不附图"]];
 showModal("<h2>确认发送诊断包</h2>"
  +(f?'<img src="'+f.img+'" style="width:100%;border-radius:12px;border:1px solid var(--line)">'
      +'<p><b>截图包含整个桌面</b>，请先关掉不想给客服看的窗口。</p>'
     :'<p>此设备只能发送诊断包（不附桌面截图）。</p>')
  +rows.map(function(r){return '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span class="muted">'+esc(r[0])+"</span><b>"+esc(String(r[1]))+"</b></div>"}).join("")
  +'<p class="muted">不含会员资料、密码、密钥。</p>'
  +'<div class="foot"><button class="btn big" data-ract="diag-cancel">取消</button>'
  +'<button class="btn" data-ract="diag-retake">重新截图</button>'
  +'<button class="btn pri big" data-ract="diag-send">允许发送</button></div>',true);
 window._rmDiagNote=note}
function rmDiagSend(){
 var note=window._rmDiagNote||"";
 cloudReq("/api/diag/packages",{remote:true,method:"POST",
  body:{payload:rmPayload(note),screenshot:RM.diagShot?RM.diagShot.img:null,
   screenshot_note:RM.diagShot?"":"unsupported",device_id:cloudDeviceId()}})
 .then(function(d){RM.diagNo=d.diag_no;RM.diagShot=null;closeModal();
  rmLog("诊断包已发送 "+d.diag_no);toast("已发送，编号 "+d.diag_no);rmDiagLoad();render()})
 .catch(function(e){toast("发送失败："+e.message)})}
function rmDiagLoad(){if(!cloudToken())return;
 cloudReq("/api/diag/packages",{remote:true}).then(function(d){
  RM.diagList=d.packages||[];var el=document.getElementById("rmDiagList");
  if(el)el.innerHTML=rmDiagListHtml()}).catch(function(){})}
function rmShareConfirm(){
 if(!cloudToken()){toast("先云端登录");return}
 if(!rmCanShare()){toast("共享需老板账号授权，请找老板");return}
 if(Date.now()<RM.lockUntil){toast("紧急停止锁定中，稍后再开");return}
 RM.minutes=parseInt((document.getElementById("rmMinutes")||{}).value,10)||10;
 RM.intervalMs=parseInt((document.getElementById("rmInterval")||{}).value,10)||2500;
 RM.batchAllow=!!(document.getElementById("rmBatchAllow")||{}).checked;
 var sel=document.getElementById("rmDisplaySel");if(sel)RM.diagDisplayId=sel.value;
 showModal("<h2>开始共享桌面</h2><p>客服能看到<b>整个桌面</b>。共享中顶部常驻停止按钮。</p>"
  +'<p class="muted">观看和操作分开授权：开始共享只给看，操作要再单独点「允许客服操作」。</p>'
  +'<div class="foot"><button class="btn big" data-ract="diag-cancel">取消</button>'
  +'<button class="btn pri big" data-ract="share-go">确认共享</button></div>')}
function rmShareStart(){
 closeModal();
 /* 先截一帧确认能采集，再建会话，避免建了会话没画面 */
 rmCaptureDesktop().then(function(f){
  return cloudReq("/api/remote/sessions",{remote:true,method:"POST",
   body:{mode:"frames",minutes:RM.minutes,control:false,batch_allowed:RM.batchAllow,
    display_id:RM.diagDisplayId,device_id:cloudDeviceId(),
    store_name:(S.store&&S.store.name)||"",platform:rmPayload("").platform,
    app_version:APP_VERSION}}).then(function(d){
   RM.session={id:d.session_id,diag_no:d.diag_no,nonce:d.control_nonce||""};
   RM.expiresAt=d.expires_at*1000;RM.startedAt=Date.now();RM.seq=0;RM.lastCtlSeq=0;
   RM.bytes=0;RM.fail=0;RM.control=false;
   rmLog("开始共享 "+d.diag_no+"（"+RM.minutes+" 分钟）");
   rmTopBar();rmSendFrame(f);
   if(RM.batchAllow)RM.ctlTimer=setInterval(rmCtlPoll,800);
   RM.frameTimer=setInterval(rmFrameTick,RM.intervalMs);
   RM.hbTimer=setInterval(rmHeartbeat,10000);
   RM.tickTimer=setInterval(rmTick,1000);
   render()})})
 .catch(function(e){var m=String(e&&e.message||e);
   var why=m==="unsupported"?"此设备只能发送诊断包，不能共享桌面"
    :/401|unauthorized|token/i.test(m)?"云端登录已过期，请重新云端登录后再共享"
    :/403|forbidden|role/i.test(m)?"当前账号无共享权限，需老板/门店账号"
    :/没拿到屏幕|capture|display/i.test(m)?"桌面捕获失败："+m+"（检查屏幕权限后重试）"
    :/fetch|network|timeout|HTTP 5/i.test(m)?"连不上远程服务器（国外网络慢）："+m+"，稍后再试"
    :"共享失败："+m;
   rmLog(why);toast(why)})}
function rmFrameTick(){if(!RM.session||RM.frameBusy)return;
 RM.frameBusy=true;
 rmCaptureDesktop().then(rmSendFrame)
 .catch(function(){RM.fail++;if(RM.fail>=3)rmStop("capture_fail")})
 .then(function(){RM.frameBusy=false})}
function rmSendFrame(f){if(!RM.session)return Promise.resolve();
 RM.seq++;RM.bytes+=Math.round(f.img.length*0.75);
 return cloudReq("/api/remote/sessions/"+RM.session.id+"/frame",{remote:true,method:"POST",
  body:{seq:RM.seq,img:f.img,w:f.w,h:f.h,ts:Date.now()}})
 .then(function(){RM.fail=0})
 .catch(function(e){RM.fail++;
  if(/expired|not_active|session/.test(String(e.message)))rmStopLocal("timeout");
  else if(RM.fail>=3)rmStop("disconnect")})}
function rmHeartbeat(){if(!RM.session)return;
 cloudReq("/api/remote/sessions/"+RM.session.id+"/heartbeat",{remote:true,method:"POST",body:{}})
 .then(function(d){if(d&&d.expires_at)RM.expiresAt=d.expires_at*1000;
  if(d&&d.stopped)rmStopLocal("admin")})
 .catch(function(){RM.fail++;if(RM.fail>=3)rmStop("disconnect")})}
function rmTick(){var el=document.getElementById("rmRemain");if(el)el.textContent=rmRemainText();
 var tb=document.getElementById("rmTopRemain");if(tb)tb.textContent=rmRemainText();
}
function rmTopBar(){
 var old=document.getElementById("rmTopBar");if(old)old.remove();
 if(!RM.session)return;
 var d=document.createElement("div");d.id="rmTopBar";
 d.style.cssText="position:fixed;top:0;left:0;right:0;z-index:2147483000;background:#141519;color:#f5ead2;"
  +"display:flex;gap:10px;align-items:center;justify-content:center;padding:8px 12px;"
  +"font-weight:700;box-shadow:0 2px 14px rgba(0,0,0,.4);flex-wrap:wrap";
 d.innerHTML="<span>正在共享桌面"
  +(RM.control?" · 客服可操作":" · 仅观看")+"</span>"
  +(RM.control?"<button data-ract='control-off' style='background:#d9b96f;border:0;border-radius:8px;padding:8px 16px;font-weight:800;cursor:pointer'>停止操作</button>":"")
  +"<button data-ract='share-stop' style='background:#d9b96f;border:0;border-radius:8px;padding:8px 16px;font-weight:800;cursor:pointer'>停止</button>"
  +"<button data-ract='emergency' style='background:#c0392b;color:#fff;border:0;border-radius:8px;padding:8px 18px;font-weight:900;cursor:pointer'>紧急停止</button>";
 document.body.appendChild(d)}
function rmStopLocal(reason){
 [RM.frameTimer,RM.hbTimer,RM.ctlTimer,RM.tickTimer].forEach(function(t){if(t)clearInterval(t)});
 RM.frameTimer=RM.hbTimer=RM.ctlTimer=RM.tickTimer=null;
 if(window.dscjRemote&&dscjRemote.controlStop)dscjRemote.controlStop().catch(function(){});
 var was=RM.session;RM.session=null;RM.control=false;
 var tb=document.getElementById("rmTopBar");if(tb)tb.remove();
 if(was)rmLog("共享已停止（"+reason+"）");
 if(view==="remote")render();
 return was}
function rmStop(reason){
 var was=RM.session;if(!was){rmStopLocal(reason);return}
 cloudReq("/api/remote/sessions/"+was.id+"/stop",{remote:true,method:"POST",
  body:{reason:reason||"merchant"}}).catch(function(){});
 rmStopLocal(reason||"merchant");toast("共享已停止")}
function rmEmergency(){
 RM.lockUntil=Date.now()+60000;
 rmStop("emergency");toast("已紧急停止，60 秒内不能重开")}
function __fsc103643(__fsL103642){
if(__fsL103642.on&&!RM.session){toast("先开始共享");return {__r:1,v:undefined};}
if(__fsL103642.on&&!rmIsPC()){toast("此设备不能被操作");return {__r:1,v:undefined};}
if(__fsL103642.on&&!rmCanShare()){toast("操作授权需老板账号");return {__r:1,v:undefined};}
__fsL103642.go=(function(){
  cloudReq("/api/remote/sessions/"+RM.session.id+"/control-allow",{remote:true,method:"POST",
   body:{allow:!!__fsL103642.on}}).then(function(){
   RM.control=!!__fsL103642.on;rmLog(__fsL103642.on?"已允许客服操作":"已停止客服操作（保留观看）");
   if(__fsL103642.on){RM.fail=0;if(RM.ctlTimer)clearInterval(RM.ctlTimer);
    RM.ctlTimer=setInterval(rmCtlPoll,350);rmCtlPoll()}
   else if(RM.ctlTimer&&!RM.batchAllow){clearInterval(RM.ctlTimer);RM.ctlTimer=null}
   rmTopBar();render()}).catch(function(e){toast("操作授权失败："+e.message)})});
}
function __fsc103644(__fsL103642){
if(__fsL103642.on){
  showModal("<h2>允许客服操作</h2><p>客服能移动鼠标、点击和输入文字。"
   +"请勿在共享时打开支付、密码页面。随时可点顶部「停止操作」或「紧急停止」（Ctrl+Alt+End）。</p>"
   +'<div class="foot"><button class="btn big" data-ract="diag-cancel">取消</button>'
   +'<button class="btn pri big" data-ract="control-go">确认允许</button></div>');
  window._rmControlGo=function(){closeModal();
   dscjRemote.controlStart().then(__fsL103642.go).catch(function(e){toast("控制启动失败："+(e&&e.message||e))})};
 }else{
  if(window.dscjRemote&&dscjRemote.controlStop)dscjRemote.controlStop().catch(function(){});
  __fsL103642.go()}
}
function rmControlSet(on){var __fsL103642={__this:this,__args:arguments};__fsL103642.on=on;var __hs=[__fsc103643,__fsc103644];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103642);if(__o&&__o.__r)return __o.v}}
var RM_VK={Enter:13,Escape:27,Esc:27,Tab:9,Backspace:8,Delete:46,Insert:45,Home:36,End:35,
 PageUp:33,PageDown:34,ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40,
 " ":32,Space:32,Control:17,Alt:18,Shift:16,Meta:91,Win:91,CapsLock:20};
for(var _rmi=1;_rmi<=12;_rmi++)RM_VK["F"+_rmi]=111+_rmi;
function rmVk(key){if(RM_VK[key])return RM_VK[key];
 if(/^[a-zA-Z0-9]$/.test(key))return key.toUpperCase().charCodeAt(0);
 var p={";":186,"=":187,",":188,"-":189,".":190,"/":191,"`":192,"[":219,"\\":220,"]":221,"'":222};
 return p[key]||0}
function rmNormToPx(x,y,display){var d=display||RM.display||{bounds:{x:0,y:0,width:screen.width,height:screen.height},scaleFactor:1};
 var b=d.bounds,sf=d.scaleFactor||1;
 return{px:Math.round((b.x+Math.min(1,Math.max(0,x))*b.width)*sf),
        py:Math.round((b.y+Math.min(1,Math.max(0,y))*b.height)*sf)}}
function rmCtlPoll(){if(!RM.session||(!RM.control&&!RM.batchAllow))return;
 cloudReq("/api/remote/sessions/"+RM.session.id+"/control?since="+RM.lastCtlSeq,{remote:true})
 .then(function(d){RM.fail=0;
  (d.commands||[]).forEach(function(c){
   if(c.seq<=RM.lastCtlSeq)return;RM.lastCtlSeq=c.seq;rmExecCmd(c)})})
 .catch(function(){RM.fail++;
  if(RM.fail>=3&&RM.control){rmLog("连接中断，已自动停止操作");
   RM.control=false;if(RM.ctlTimer)clearInterval(RM.ctlTimer);RM.ctlTimer=null;
   if(window.dscjRemote)dscjRemote.controlStop().catch(function(){});
   rmTopBar();if(view==="remote")render();toast("连接中断，已自动停止操作")}})}
function __fsc103646(__fsL103645){
if(__fsL103645.c.type==="batch"){rmExecBatch(__fsL103645.c);return {__r:1,v:undefined};}
if(!RM.control||!window.dscjRemote)return {__r:1,v:undefined};
__fsL103645.pt=(rmNormToPx(__fsL103645.c.x||0,__fsL103645.c.y||0));
__fsL103645.cmd=({type:__fsL103645.c.type,px:__fsL103645.pt.px,py:__fsL103645.pt.py,dy:__fsL103645.c.dy||0});
if(__fsL103645.c.type==="key"){__fsL103645.cmd.vk=rmVk(__fsL103645.c.key||"");
  __fsL103645.cmd.mods=(__fsL103645.c.mods||[]).map(rmVk).filter(Boolean);
  if(!__fsL103645.cmd.vk)return {__r:1,v:undefined};}
}
function __fsc103647(__fsL103645){
if(__fsL103645.c.type==="text"){__fsL103645.cmd.text=String(__fsL103645.c.text||"").slice(0,500);if(!__fsL103645.cmd.text)return {__r:1,v:undefined};}
if(["move","click","dblclick","rclick","mclick","wheel","key","text"].indexOf(__fsL103645.c.type)<0)return {__r:1,v:undefined};
dscjRemote.controlSend(__fsL103645.cmd).catch(function(){});
if(__fsL103645.c.type!=="move")rmLog("客服操作："+__fsL103645.c.type+(__fsL103645.c.type==="text"?"（"+__fsL103645.cmd.text.length+" 字）":
   __fsL103645.c.type==="key"?" "+(__fsL103645.c.mods||[]).concat([__fsL103645.c.key]).join("+"):""))
}
function rmExecCmd(c){var __fsL103645={__this:this,__args:arguments};__fsL103645.c=c;var __hs=[__fsc103646,__fsc103647];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103645);if(__o&&__o.__r)return __o.v}}
function __fsc103649(__fsL103648){
__fsL103648.action=(__fsL103648.c.action);__fsL103648.params=(__fsL103648.c.params||{});__fsL103648.ok=(true);__fsL103648.msg=("已执行");
}
function __fsc103650(__fsL103648){
try{
  if(__fsL103648.action==="clear-cache"){
   if(window.caches)caches.keys().then(function(ks){ks.forEach(function(k){caches.delete(k)})});
  }else if(__fsL103648.action==="check-upgrade"||__fsL103648.action==="push-upgrade"){
   if(typeof checkUpgrade==="function")checkUpgrade(function(){});else{__fsL103648.ok=false;__fsL103648.msg="升级检查不可用"}
  }else if(__fsL103648.action==="restart-app"){__fsL103648.msg="即将重启软件";
   (async function(){try{await flushSaveDone()}catch(e){}
    setTimeout(function(){location.reload()},300)})();
  }else if(__fsL103648.action==="set-appearance"){
   __fsL103648.allow=({primary:1,accent:1,radius:1,fontsize:1});
   Object.keys(__fsL103648.params).forEach(function(k){if(__fsL103648.allow[k])S.theme[k]=__fsL103648.params[k]});
   save();applyTheme();render();
  }else{__fsL103648.ok=false;__fsL103648.msg="不支持的指令"}
 }catch(e){__fsL103648.ok=false;__fsL103648.msg=String(e&&e.message||e).slice(0,120)}
rmLog("客服下发修复："+__fsL103648.action+" "+(__fsL103648.ok?"成功":"失败"));
toast("客服下发了修复："+__fsL103648.action);
}
function __fsc103651(__fsL103648){
if(RM.session)cloudReq("/api/remote/sessions/"+RM.session.id+"/batch-ack",
  {remote:true,method:"POST",body:{seq:__fsL103648.c.seq,batch_id:__fsL103648.c.batch_id||"",ok:__fsL103648.ok,msg:__fsL103648.msg}}).catch(function(){})
}
function rmExecBatch(c){var __fsL103648={__this:this,__args:arguments};__fsL103648.c=c;var __hs=[__fsc103649,__fsc103650,__fsc103651];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103648);if(__o&&__o.__r)return __o.v}}
function __fsc103653(__fsL103652){
rmDiagPreview();
}
function __fsc103655(__fsL103652){
rmDiagSend();
}
function __fsc103657(__fsL103652){
closeModal();
rmDiagPreview()
}
function __fsc103659(__fsL103652){
closeModal();
}
function __fsc103661(__fsL103652){
if(__fsL103652.act==="diag-copy"){try{navigator.clipboard.writeText(RM.diagNo)}catch(e2){}toast("编号 "+RM.diagNo)}
 else if(__fsL103652.act==="diag-del"){__fsL103652.id=(__fsL103652.el.getAttribute("data-id"));
  cloudReq("/api/diag/packages/"+__fsL103652.id+"/delete",{remote:true,method:"POST",body:{}})
  .then(function(){toast("已删除");rmDiagLoad()}).catch(function(e2){toast("删除失败："+e2.message)})}
 else if(__fsL103652.act==="share-start")rmShareConfirm();
 else if(__fsL103652.act==="share-go")rmShareStart();
 else if(__fsL103652.act==="share-stop")rmStop("merchant");
 else if(__fsL103652.act==="emergency")rmEmergency();
 else if(__fsL103652.act==="control-on")rmControlSet(true);
 else if(__fsL103652.act==="control-go"){if(window._rmControlGo)window._rmControlGo()}
 else if(__fsL103652.act==="control-off")rmControlSet(false);
}
function __fsc103663(__fsL103652){
if(__fsL103652.act==="diag-cancel"){var __fso103660=__fsc103659(__fsL103652);if(__fso103660&&(__fso103660.__r||__fso103660.__b||__fso103660.__c))return __fso103660;}else{var __fso103662=__fsc103661(__fsL103652);if(__fso103662&&(__fso103662.__r||__fso103662.__b||__fso103662.__c))return __fso103662;}
}
function __fsc103665(__fsL103652){
if(__fsL103652.act==="diag-retake"){var __fso103658=__fsc103657(__fsL103652);if(__fso103658&&(__fso103658.__r||__fso103658.__b||__fso103658.__c))return __fso103658;}else{var __fso103664=__fsc103663(__fsL103652);if(__fso103664&&(__fso103664.__r||__fso103664.__b||__fso103664.__c))return __fso103664;}
}
function __fsc103667(__fsL103652){
if(__fsL103652.act==="diag-send"){var __fso103656=__fsc103655(__fsL103652);if(__fso103656&&(__fso103656.__r||__fso103656.__b||__fso103656.__c))return __fso103656;}else{var __fso103666=__fsc103665(__fsL103652);if(__fso103666&&(__fso103666.__r||__fso103666.__b||__fso103666.__c))return __fso103666;}
}
function __fsc103669(__fsL103652){
__fsL103652.el=(__fsL103652.e.target.closest&&__fsL103652.e.target.closest("[data-ract]"));
if(!__fsL103652.el)return {__r:1,v:undefined};
__fsL103652.act=(__fsL103652.el.getAttribute("data-ract"));
if(__fsL103652.act==="diag-preview"){var __fso103654=__fsc103653(__fsL103652);if(__fso103654&&(__fso103654.__r||__fso103654.__b||__fso103654.__c))return __fso103654;}else{var __fso103668=__fsc103667(__fsL103652);if(__fso103668&&(__fso103668.__r||__fso103668.__b||__fso103668.__c))return __fso103668;}
}
document.addEventListener("click",function (e){var __fsL103652={__this:this,__args:arguments};__fsL103652.e=e;var __hs=[__fsc103669];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103652);if(__o&&__o.__r)return __o.v}});
document.addEventListener("keydown",function(e){
 if(e.ctrlKey&&e.altKey&&(e.key==="End"||e.code==="End")){e.preventDefault();rmEmergency()}});
if(window.dscjRemote&&dscjRemote.onEmergency)dscjRemote.onEmergency(function(){rmEmergency()});
window.addEventListener("beforeunload",function(){
 if(RM.session&&navigator.sendBeacon){/* 关软件即停：尽力通知，服务端心跳超时兜底 */}});

