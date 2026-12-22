function receiptSettingsHtml(){var __fsL105156={__this:this,__args:arguments};var __hs=[__fsc105157,__fsc105158,__fsc105159];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105156);if(__o&&__o.__r)return __o.v}}
/* 打印助手令牌: 电脑版主进程 IPC dscj-print-agent-token 生成,
   手机/副机借打印时填此令牌。桥名多路兼容, 网页版无桥如实提示。 */
function printAgentTokenFetch(){
 if(window._printAgentToken)return Promise.resolve(window._printAgentToken);
 var tries=[];
 try{
  [window.dscjPrint,window.electronAPI,window.PCPosNative,window.dscjTools]
   .forEach(function(b){if(!b)return;
    ["agentToken","printAgentToken","getPrintAgentToken"].forEach(function(fn){
     if(typeof b[fn]==="function")tries.push(function(){return b[fn]()})});
    if(typeof b.invoke==="function")
     tries.push(function(){return b.invoke("dscj-print-agent-token")})});
 }catch(e){}
 var chain=Promise.reject(new Error("no-bridge"));
 tries.forEach(function(t){
  chain=chain.catch(function(){return t()}).then(function(r){
   var tok=r&&(r.token||r);
   if(typeof tok==="string"&&tok){window._printAgentToken=tok;return tok}
   throw new Error("empty")})});
 return chain.catch(function(){return ""})}
function printAgentTokenRowHtml(){
 var tok=window._printAgentToken||"";
 if(!tok&&!window._printAgentTokenAsked){
  window._printAgentTokenAsked=1;
  printAgentTokenFetch().then(function(t){
   var el=document.getElementById("ps-agent-token");
   if(el)el.value=t||"电脑版才有令牌（网页版没有）";
   var cp=document.getElementById("ps-agent-token-copy");
   if(cp)cp.disabled=!t})}
 return '<div class="param-sec">打印助手令牌</div>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">'
  +'<label class="f" style="flex:1;min-width:260px"><span>本机打印助手令牌（手机/副机借打印时填这个）</span>'
  +'<input id="ps-agent-token" readonly value="'
  +esc(tok||"正在读取…")+'" aria-label="打印助手令牌"></label>'
  +'<button class="btn pri" id="ps-agent-token-copy" data-act="print-agent-token-copy"'
  +(tok?"":" disabled")+'>复制令牌</button>'
  +'<button class="btn" data-act="print-agent-token-refresh">重新读取</button></div>'
  +'<p class="muted">令牌由电脑版自动生成，不要发给外人；换电脑后令牌会变，副机要重新填。</p>'}
function printSettingsCardHtml(){
 var ps=ensurePrintSettings();
 function prOpts(sel){
  return '<option value="">不指定</option>'+S.printers.map(function(pr){
   return '<option value="'+pr.id+'"'+(sel===pr.id?" selected":"")+">"
    +esc((pr.code?pr.code+" ":"")+pr.name)+"</option>"}).join("")}
 return '<div class="card" id="printSettingsCard"><h3>打印设置</h3>'
  +'<div class="param-sec">打印机 · 单据 · 区域绑定</div>'
  +'<p class="muted">单据打印机/份数/切纸在「单据编辑」设；'
  +'区域/档口绑定在打印机列表/编辑里</p>'
  +'<div class="param-grid">'
  +'<label class="f"><span>默认前台打印机</span><select id="ps-default-front" aria-label="默认前台打印机">'+prOpts(ps.defaultFront)+"</select></label>"
  +'<label class="f"><span>默认厨房打印机</span><select id="ps-default-kitchen" aria-label="默认厨房打印机">'+prOpts(ps.defaultKitchen)+"</select></label>"
  +'<label class="f"><span>备用前台打印机</span><select id="ps-backup-front" aria-label="备用前台打印机">'+prOpts(ps.backupFront)+"</select></label>"
  +'<label class="f"><span>备用厨房打印机</span><select id="ps-backup-kitchen" aria-label="备用厨房打印机">'+prOpts(ps.backupKitchen)+"</select></label>"
  +"</div>"
  +'<div class="param-sec">故障 · 重打 · 记录</div><div class="param-grid">'
  +tf("ps-retry-sec","自动重试间隔（秒）",ps.retrySec,"number")
  +tf("ps-max-retries","最多自动重试次数",ps.maxRetries,"number")
  +tf("ps-record-keep","打印记录保留条数",ps.recordKeep,"number")
  +tf("ps-delay","打印延迟（秒）",ps.printDelaySec,"number")
  +tf("ps-heartbeat","打印机巡检间隔（秒）",ps.heartbeatSec,"number")
  +tf("ps-label-w","标签宽（mm）",ps.labelW,"number")
  +tf("ps-label-h","标签高（mm）",ps.labelH,"number")
  +"</div><div class=\"param-switches\">"
  +tsw("ps-auto-retry","失败自动重试补打",ps.autoRetry)
  +tsw("ps-failover","故障自动切备用打印机",ps.failover)
  +tsw("ps-fault-voice","故障语音播报",ps.faultVoice)
  +tsw("ps-fault-modal","故障弹窗提醒",ps.faultModal)
  +tsw("ps-split-kitchen","后厨按分类/档口分单打印",ps.splitKitchen)
  +tsw("ps-auto-reconnect","断线自动重连",ps.autoReconnect)+"</div>"
  +'<p class="muted">巡检记录最后检测时间 · 网页版以实际打印为准</p>' 
  +'<div class="param-sec">移动打印 · 云打印</div><div class="param-grid">'
  +tf("ps-cloud-url","云打印接口地址（预留，填了才走云打印）",ps.cloudPrintUrl)
  +'<label class="f"><span>云打印口令</span><input id="ps-cloud-token" type="password" value="'+esc(ps.cloudPrintToken||"")+'" aria-label="云打印口令"></label>'
  +"</div><div class=\"param-switches\">"
  +tsw("ps-mobile","允许手机/平板移动打印（同一账号下单出单）",ps.mobilePrint)+"</div>"
  +'<p class="muted">手机/扫码下单从本机打印机出单；'
  +'云打印未填接口进补打队列</p>'
  +printAgentTokenRowHtml()
  +'<div class="row"><button class="btn pri big" data-act="print-settings-save">保存打印设置</button></div></div>'}
/* 打印记录列表：筛选/搜索/查看内容/重打/导出 */
var printRecF="全部",printRecQ="";
function printRecBadge(st){
 return st==="成功"?'<span class="badge b-free">成功</span>'
  :st==="已补打成功"?'<span class="badge b-res">已补打成功</span>'
  :st==="失败待补打"?'<span class="badge" style="background:rgba(201,59,50,.1);color:#c93b32">失败待补打</span>'
  :st==="已取消"?'<span class="badge b-risk">已取消</span>'
  :'<span class="badge b-busy">'+esc(st||"待打印")+'</span>'}
function printRecFiltered(){
 ensurePrintRecords();
 return S.printRecords.filter(function(r){
  if(printRecF!=="全部"&&r.status!==printRecF)return false;
  if(printRecQ&&((r.title||"")+(r.printerName||"")+(r.area||"")+(r.content||""))
   .indexOf(printRecQ)<0)return false;
  return true})}
function printRecListHtml(){
 var list=printRecFiltered();
 if(!list.length)return '<div class="muted">暂无打印记录，下单、预结单、结账、测试打印后都会记在这里。</div>';
 return '<table><tr><th>时间</th><th>单据</th><th>打印机</th><th>状态</th><th>操作</th></tr>'
  +list.slice(0,50).map(function(r){
   var inQueue=(S.printQueue||[]).some(function(j){return j.id===r.jobId&&j.status!=="done"});
   return "<tr><td>"+esc(r.doneAt||r.createdAt||"")+"</td>"
    +"<td><b>"+esc(r.title)+"</b>"
    +((r.kind||r.area)?'<br><span class="muted">'+esc([r.kind,r.area].filter(Boolean).join(" · "))+"</span>":"")
    +(r.lastError?'<br><span style="color:#c93b32">'+esc(r.lastError)
      +(r.retries?" · 已重试 "+r.retries+" 次":"")+"</span>"
      :r.retries?'<br><span class="muted">重试 '+r.retries+" 次后成功</span>":"")
    +"</td><td>"+esc(r.printerName||"—")+"</td>"
    +"<td>"+printRecBadge(r.status)+"</td>"
    +'<td><button class="mini" data-act="print-rec-view" data-id="'+r.id+'">查看</button> '
    +(r.status==="失败待补打"&&inQueue
      ?'<button class="mini" data-act="print-retry" data-id="'+r.jobId+'">立即补打</button> '
      :'<button class="mini" data-act="print-rec-reprint" data-id="'+r.id+'">重打</button> ')
    +'<button class="mini red" data-act="print-rec-del" data-id="'+r.id+'">删记录</button>'
    +"</td></tr>"}).join("")
  +"</table>"
  +(list.length>50?'<p class="muted">只显示最近 50 条，共 '+list.length+' 条，导出 CSV 看全部。</p>':"")}
function printRecordsCardHtml(){
 ensurePrintRecords();
 var all=S.printRecords;
 var n=function(st){return all.filter(function(r){return r.status===st}).length};
 return '<div class="card" id="printRecordsCard"><h3>打印记录（'+all.length+' 条）</h3>'
  +'<p class="muted">成功 '+n("成功")+' · 已补打成功 '+n("已补打成功")
  +' · 失败待补打 '+n("失败待补打")+' · 已取消 '+n("已取消")+'</p>'
  +'<div class="row" style="margin-bottom:12px"><div class="tabs" style="margin:0">'
  +["全部","成功","已补打成功","失败待补打","已取消"].map(function(f){
    return '<button data-act="print-rec-filter" data-v="'+f+'" class="'
     +(printRecF===f?"on":"")+'">'+f+"</button>"}).join("")
  +'</div><input id="printRecQ" class="grow" placeholder="搜单据 / 打印机 / 内容" value="'
  +esc(printRecQ)+'" aria-label="搜索打印记录">'
  +'<button class="btn" data-act="print-rec-export">导出 CSV</button>'
  +(all.length?'<button class="btn" data-act="print-rec-clear">清空记录</button>':"")
  +'</div><div id="printRecList">'+printRecListHtml()+"</div></div>"}
function __fsc4383(L){
L.base=(S.settings.printerBase||"192.168.1.200");
L.bp=(ipParts(L.base)||[192,168,1,200]);
L.prefix=(L.bp[0]+"."+L.bp[1]+"."+L.bp[2]+".");
L.seen=({});L.conflicts=(0);
S.printers.forEach(function(pr){if(L.seen[pr.ip])L.conflicts++;L.seen[pr.ip]=(L.seen[pr.ip]||0)+1});
L.h=('<div class="card"><h3>打印故障提示</h3>'
  +'<label class="switch"><input type="checkbox" id="pf-alert-on"'
  +((!S.settings||S.settings.printFaultAlert!==false)?" checked":"")
  +'> 营业界面显示打印故障提示</label> '
  +'<button class="btn pri" data-act="print-fault-alert-save">保存</button></div>');
L.h+=receiptSettingsHtml();
L.h+=printSettingsCardHtml();
L.h+=printChannelCardHtml();
L.h+='<div class="card"><h3>打印机号段</h3>'
  +'<p class="muted">前台 '+L.prefix+L.bp[3]+' 起 · 厨房 '+L.prefix+(L.bp[3]+10)
  +' 起 · 凉菜 '+L.prefix+(L.bp[3]+20)+' 起 · 吧台 '+L.prefix+(L.bp[3]+30)+' 起 · 标签 '+L.prefix+(L.bp[3]+40)
  +' 起</p>'
  +'<div class="row"><label>号段起点 <input id="pr-base" value="'+esc(L.base)+'" style="width:170px" aria-label="号段起点"></label>'
  +'<button class="btn pri" data-act="printer-scan">扫描分配号段</button>'
  +(L.conflicts?'<button class="btn danger" data-act="printer-fix">修复 '+L.conflicts+' 处 IP 冲突</button>'
    :'<span class="badge b-free">无 IP 冲突</span>')
  +"</div>";
L.byIp=({});
S.printers.forEach(function(pr){L.byIp[pr.ip]=pr});
L.h+='<div class="row" style="margin-top:16px;gap:6px">';
for(L.last=(L.bp[3]);L.last<=Math.min(254,L.bp[3]+49);L.last++){
  L.ip=(L.prefix+L.last);L.pr2=(L.byIp[L.ip]);
  L.h+='<span class="badge '+(L.pr2?"b-busy":"b-free")+'" title="'+esc(L.pr2?L.pr2.name+"（"+(L.pr2.cat||printerCat(L.pr2.kind).cat)+"）":"空闲")
   +'" style="min-width:52px;text-align:center;font-weight:800;'+(L.pr2?"background:#fde8e5;color:#c0392b;box-shadow:inset 0 0 0 1.5px #e5736b":"background:#e6f6ec;color:#1e7d4f;box-shadow:inset 0 0 0 1.5px #57b47e")+'">.'+L.last+(L.pr2?" "+esc(L.pr2.code||printerCat(L.pr2.kind).code):"")+"</span>"}
L.h+="</div></div>";
L.h+=printerSearchCardHtml();
L.cover=(S.areas.map(function(a){
  var bound=S.printers.filter(function(pr){return (pr.areas||[]).indexOf(a)>=0});
  return esc(a)+" → "+(bound.length?bound.map(function(pr){return esc(pr.name)}).join("、"):"全部区域打印机")}).join(" · "));
}
function __fsc4384(L){
L.h+='<div class="card"><div class="row"><h3 style="margin:0">打印机（'+S.printers.length+' 台）</h3><span class="grow"></span>'+bulkBtn("printer")+'</div>'
  +'<p class="muted">绑定区域'
  +(L.cover?"<br>"+L.cover:"")+"</p>"
  +'<table><tr><th>编号</th><th>名称</th><th>归类</th><th>绑定桌台区域</th><th>IP : 端口</th><th>状态</th><th>操作</th></tr>'
  +S.printers.map(function(pr){
   var dup=L.seen[pr.ip]>1;
   return "<tr><td><b>"+esc(pr.code||"未编号")+"</b></td><td>"+esc(pr.name)+'<br><span class="muted">'+esc(printerMetaText(pr))+'</span><br><span class="muted">真打印：'+esc(printerChannelLabel(pr))+"</span></td><td>"
    +'<span class="badge b-res">'+esc(pr.cat||printerCat(pr.kind).cat)+"</span> "+esc(pr.kind)+"</td>"
    +'<td style="min-width:240px"><div class="bind-chips">'
    +'<button class="bind-chip'+(!(pr.areas||[]).length?" on":"")+'" data-act="printer-area-all" data-id="'+pr.id+'">全部区域</button>'
    +S.areas.map(function(a){
       return '<button class="bind-chip'+((pr.areas||[]).indexOf(a)>=0?" on":"")
        +'" data-act="printer-area" data-id="'+pr.id+'" data-a="'+esc(a)+'">'+esc(a)+" "
        +S.tables.filter(function(x){return x.area===a}).length+"桌</button>"}).join("")
    +"</div></td><td"
    +(dup?' style="color:#c93b32;font-weight:700"':"")+">"+esc(pr.ip)+":"+pr.port+(dup?"（冲突）":"")+"</td><td>"
    +'<span class="badge '+(pr.on?"b-free":"b-res")+'">'+(pr.on?"已连接":"未连接")+"</span></td><td>"
    +'<select data-printer-fault="'+pr.id+'" aria-label="打印机状态" style="min-height:34px;padding:4px 8px">'
    +["正常","缺纸","卡纸","离线","网络不通"].map(function(f){
       return '<option '+(pr.fault===f?"selected":"")+">"+f+"</option>"}).join("")+"</select> "
    +'<button class="mini" data-act="printer-assign" data-id="'+pr.id+'">重新分配</button>'
    +'<button class="mini" data-act="printer-edit" data-id="'+pr.id+'">编辑</button>'
    +'<button class="mini" data-act="printer-test" data-id="'+pr.id+'">测试打印</button>'
    +'<button class="mini" data-act="printer-driver" data-id="'+pr.id+'">驱动</button>'
    +'<button class="mini" data-act="printer-toggle" data-id="'+pr.id+'">'+(pr.on?"断开":"连接")+"</button>"
    +'<button class="mini red" data-act="printer-del" data-id="'+pr.id+'">删除</button></td></tr>'}).join("")
  +"</table>"
  +'<div class="row" style="margin-top:14px;flex-wrap:wrap"><input id="pr-name" placeholder="打印机名" class="grow">'
  +'<select id="pr-kind" aria-label="打印机类型"><option>收银</option><option>前台</option><option>后厨</option><option>厨房</option><option>凉菜</option><option>吧台</option><option>标签</option></select>'
  +'<select id="pr-interface" aria-label="打印机接口"><option>网口</option><option>USB</option><option>蓝牙</option><option>WiFi</option><option>串口</option></select>'
  +'<select id="pr-paper" aria-label="纸宽"><option value="80">80mm</option><option value="58">58mm</option></select>'
  +'<input id="pr-ip" placeholder="IP 留空自动分配号段" class="grow">'
  +'<button class="btn pri" data-act="printer-add">添加打印机</button></div>'
  +'</div>';
L.pending=(S.printQueue.filter(function(j){return j.status!=="done"}));
L.doneJobs=(S.printQueue.filter(function(j){return j.status==="done"}));
L.h+='<div class="card"><h3>补打队列</h3>'
  +(L.pending.length?L.pending.map(function(j){
     return '<div class="row" style="padding:11px 0;border-bottom:1px solid var(--line)">'
      +'<span class="badge" style="background:rgba(201,59,50,.1);color:#c93b32">'+esc(j.lastError||"待打印")+"</span>"
      +'<div class="grow"><b>'+esc(j.title)+'</b><div class="muted">'+esc(j.printerName)+" · "+j.createdAt
      +" "+(j.area?" · "+esc(j.area):"")+" 入队 · 已重试 "+j.retries+" 次 · 自动重试中</div></div>"
      +'<button class="btn pri" data-act="print-retry" data-id="'+j.id+'">立即补打</button>'
      +'<button class="btn" data-act="print-cancel" data-id="'+j.id+'">取消任务</button></div>'}).join("")
    :'<div class="muted">暂无待补打</div>')
  +(L.doneJobs.length?'<p class="muted" style="margin-top:12px">最近打印成功：'
     +L.doneJobs.slice(0,5).map(function(j){return esc(j.title)+" "+esc(j.doneAt||"")}).join(" · ")+"</p>":"")
  +"</div>";
L.h+=printRecordsCardHtml();
L.h+='<div class="card"><h3>打印故障记录</h3>'
  +(S.printFaults.length?'<table><tr><th>时间</th><th>单据</th><th>打印机</th><th>故障</th><th>状态</th></tr>'
    +S.printFaults.slice(0,20).map(function(f){return "<tr><td>"+esc(f.t)+"</td><td>"+esc(f.title)
      +"</td><td>"+esc(f.printer)+"</td><td>"+esc(f.type)+"</td><td>"
      +'<span class="badge '+(f.resolved?"b-free":"b-busy")+'">'+(f.resolved?"已补打恢复":"待处理")+"</span></td></tr>"}).join("")
    +"</table>":'<div class="muted">暂无故障记录</div>')
  +"</div>";
return {__r:1,v:(L.h)}
}
function vPrinters(){var L={__this:this,__args:arguments};var __hs=[__fsc4383,__fsc4384];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
