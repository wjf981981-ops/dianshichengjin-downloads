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
