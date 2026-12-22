function barcodeHtml(){
 var res=barGen.done?barcodeResult():null;
 return '<h3>条码生成</h3>'
  +''
  +'<div class="tool-split"><div>'
  +'<label class="f"><span>条码类型</span><select id="bar-type" aria-label="条码类型">'
  +[["ean13","EAN-13 商品码（13 位数字）"],["code39","Code39 货号码（字母+数字）"]].map(function(t){
     return '<option value="'+t[0]+'" '+(barGen.type===t[0]?"selected":"")+">"+t[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>'+(barGen.type==="ean13"?"条码数字（12 或 13 位）":"货号（大写字母/数字）")
  +'</span><input id="bar-code" value="'+esc(barGen.code)+'" placeholder="'
  +(barGen.type==="ean13"?"如 690123456789":"如 SKU-001")+'" aria-label="条码内容"></label>'
  +'<label class="f"><span>标签文字</span><input id="bar-label" value="'
  +esc(barGen.label)+'" placeholder="" aria-label="标签文字"></label>'
  +'<div class="grid2"><label class="f"><span>打印份数</span>'
  +'<input id="bar-copies" type="number" min="1" max="200" value="'+barGen.copies
  +'" aria-label="打印份数"></label>'
  +'<label class="f"><span>标签大小</span><select id="bar-size" aria-label="标签大小">'
  +[[40,"小标签 40mm"],[50,"标准 50mm"],[60,"大标签 60mm"]].map(function(s){
     return '<option value="'+s[0]+'" '+(barGen.size===s[0]?"selected":"")+">"+s[1]+"</option>"}).join("")
  +'</select></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="tool-bar-make">生成条码</button>'
  +'<button class="btn teal big" data-act="tool-bar-print">🖨 打印条码</button>'
  +(res&&res.bits?'<button class="btn" data-act="tool-bar-download">下载图片 PNG</button>':"")
  +'</div>'
  +(res&&res.err?'<p style="color:#c93b32;font-weight:800;margin-top:12px">'+esc(res.err)+'</p>':"")
  +'</div><div><div class="barcode-box">'
  +(res&&res.bits?barcodeSvg(res,barGen.label)
    :'<p class="muted">暂无条码</p>')
  +'</div></div></div>'}
function barReadInputs(){
 var c=$("#bar-code");if(c)barGen.code=c.value.trim();
 var l=$("#bar-label");if(l)barGen.label=l.value.trim();
 var n=$("#bar-copies");
 if(n)barGen.copies=Math.max(1,Math.min(200,parseInt(n.value,10)||1));
 var s=$("#bar-size");
 if(s)barGen.size=[40,50,60].indexOf(parseInt(s.value,10))>=0?parseInt(s.value,10):50}
/* 条码打印版：整页标签预览，可发标签打印机，也可 Ctrl+P 整页打印贴商品 */
function barcodePrintHtml(){
 var res=barcodeResult();
 if(!res||!res.bits){barPrintMode=false;return barcodeHtml()}
 var pr=printerFor("标签");
 var labels="";
 for(var i=0;i<barGen.copies;i++)
  labels+='<div class="bar-label">'+barcodeSvg(res,barGen.label)+'</div>';
 return '<div class="row no-print" style="margin-bottom:14px">'
  +'<button class="btn" data-act="tool-bar-print-back">← 返回条码生成</button>'
  +'<b>条码打印 · '+esc(res.code)+' · '+barGen.copies+' 张</b>'
  +'<span class="muted">整页打印按 Ctrl+P</span></div>'
  +'<div class="card no-print" style="margin-bottom:16px"><div class="row" style="align-items:flex-end">'
  +'<label class="f" style="margin:0"><span>打印份数</span>'
  +'<input id="bar-copies" type="number" min="1" max="200" value="'+barGen.copies
  +'" aria-label="打印份数" style="width:110px"></label>'
  +'<label class="f" style="margin:0"><span>标签大小</span>'
  +'<select id="bar-size" aria-label="标签大小">'
  +[[40,"小标签 40mm"],[50,"标准 50mm"],[60,"大标签 60mm"]].map(function(s){
     return '<option value="'+s[0]+'" '+(barGen.size===s[0]?"selected":"")+">"+s[1]+"</option>"}).join("")
  +'</select></label>'
  +'<button class="btn pri big" data-act="tool-bar-print-send">🖨 发送到标签打印机</button>'
  +'<button class="btn" data-act="tool-bar-download">下载图片 PNG</button>'
  +(pr?'<span class="muted">目标：'+esc((pr.code?pr.code+" ":"")+pr.name)
    +(pr.ip?" · "+esc(pr.ip):"")+'</span>':"")
  +'</div></div>'
  +'<div class="bar-sheet" style="grid-template-columns:repeat(auto-fill,'
  +barGen.size+'mm)">'+labels+'</div>'}
/* ----- 记事本 ----- */
function noteCur(){
 return S.toolNotes.filter(function(n){return n.id===noteSelId})[0]||S.toolNotes[0]}
function noteHtml(){
 var cur=noteCur();if(cur)noteSelId=cur.id;
 return '<h3>记事本</h3>'
  +''
  +'<div class="tool-split"><div>'
  +'<div class="row" style="margin-bottom:12px"><button class="btn pri" data-act="tool-note-new">＋ 新建记事</button>'
  +'<span class="muted">共 '+S.toolNotes.length+' 条</span></div>'
  +'<div class="note-list">'
  +(S.toolNotes.length?S.toolNotes.map(function(n){
     return '<button class="note-item'+(cur&&n.id===cur.id?" on":"")
      +'" data-act="tool-note-open" data-id="'+n.id+'"><b>'+esc(n.title||"无标题")+'</b>'
      +'<span>'+esc((n.body||"").slice(0,36)||"（空）")+(n.updated?" · "+esc(n.updated):"")
      +'</span></button>'}).join("")
    :'<p class="muted">暂无记事</p>')
  +'</div></div>'
  +(cur?'<div><label class="f"><span>标题</span><input id="note-title" value="'
     +esc(cur.title)+'" placeholder="" aria-label="记事标题"></label>'
     +'<label class="f"><span>内容</span><textarea id="note-body" class="tool-area" '
     +'placeholder="" aria-label="记事内容">'+esc(cur.body)+'</textarea></label>'
     +'<div class="row"><button class="btn pri big" data-act="tool-note-save">保存</button>'
     +'<button class="btn teal big" data-act="tool-note-print">🖨 打印记事</button>'
     +'<button class="btn" data-act="tool-note-copy">复制全文</button>'
     +'<button class="btn" data-act="tool-note-export">导出 txt</button>'
     +'<button class="btn danger" data-act="tool-note-del">删除这条</button>'
     +(cur.updated?'<span class="muted">上次保存 '+esc(cur.updated)+'</span>':"")
     +'</div></div>'
    :'<div></div>')
  +'</div>'}
/* 记事打印版：整页预览，可发收银台打印机，也可 Ctrl+P 整页打印 */
function notePrintHtml(){
 var cur=noteCur();
 if(!cur){notePrintMode=false;return noteHtml()}
 var pr=printerFor("前台");
 return '<div class="row no-print" style="margin-bottom:14px">'
  +'<button class="btn" data-act="tool-note-print-back">← 返回记事本</button>'
  +'<b>记事打印 · '+esc(cur.title||"无标题")+'</b>'
  +'<span class="muted">整页打印按 Ctrl+P</span></div>'
  +'<div class="row no-print" style="margin-bottom:16px">'
  +'<button class="btn pri big" data-act="tool-note-print-send">🖨 发送到收银台打印机</button>'
  +'<button class="btn" data-act="tool-note-export">导出 txt</button>'
  +(pr?'<span class="muted">目标：'+esc((pr.code?pr.code+" ":"")+pr.name)
    +(pr.ip?" · "+esc(pr.ip):"")+'</span>':"")
  +'</div>'
  +'<div class="note-sheet"><h2>'+esc(cur.title||"无标题")+'</h2>'
  +'<div class="note-meta">'+esc(S.store.name||"")
  +(cur.updated?" · "+esc(cur.updated):"")+'</div>'
  +'<div class="note-body-print">'+esc(cur.body||"（空）")+'</div></div>'}
/* ----- 常用网址 ----- */
function linksHtml(){
 return '<h3>常用网址</h3>'
  +''
  +'<div class="link-grid">'
  +S.toolLinks.map(function(l){
     return '<div class="link-card"><b>'+esc(l.name)+'</b>'
      +(l.note?'<div class="muted" style="margin-bottom:4px">'+esc(l.note)+'</div>':"")
      +'<div class="url">'+esc(l.url)+'</div>'
      +'<div class="row"><a class="btn pri" href="'+esc(safeLink(l.url)||"#")+'" target="_blank" rel="noopener">打开 ↗</a>'
      +'<button class="mini" data-act="tool-link-copy" data-id="'+l.id+'">复制网址</button>'
      +'<button class="mini red" data-act="tool-link-del" data-id="'+l.id+'">删除</button>'
      +'</div></div>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:8px">添加网址</h3>'
  +'<div class="grid2">'
  +'<label class="f"><span>名称</span><input id="link-name" placeholder="" aria-label="网址名称"></label>'
  +'<label class="f"><span>网址</span><input id="link-url" placeholder="" aria-label="网址"></label>'
  +'<label class="f"><span>备注</span><input id="link-note" placeholder="" aria-label="备注"></label>'
  +'</div><div class="row"><button class="btn pri" data-act="tool-link-add">添加常用网址</button></div>'}
/* ----- 系统信息 ----- */
function fmtBytes(n){
 if(n==null||!isFinite(n))return "—";
 var u=["B","KB","MB","GB","TB"],i=0,v=n;
 while(v>=1024&&i<u.length-1){v/=1024;i++}
 return (v>=100?Math.round(v):Math.round(v*10)/10)+" "+u[i]}
/* 硬盘剩余：网页读不到整机硬盘，读浏览器给本系统的存储额度（总量/已用/剩余） */
function ensureDiskInfo(force){
 if(diskBusy||(diskInfo&&!force)||(diskErr&&!force))return;
 if(!navigator.storage||!navigator.storage.estimate){diskErr=true;return}
 diskBusy=true;
 navigator.storage.estimate().then(function(est){
  diskBusy=false;diskErr=false;
  diskInfo={quota:est.quota||0,usage:est.usage||0,
   free:Math.max(0,(est.quota||0)-(est.usage||0))};
  if(view==="tools"&&toolSel==="sysinfo")render()})
 .catch(function(){diskBusy=false;diskErr=true;
  if(view==="tools"&&toolSel==="sysinfo")render()})}
function sysInfoRows(){
 var ua=navigator.userAgent;
 var browser=/Edg\//.test(ua)?"Edge":/Chrome\//.test(ua)?"Chrome"
  :/Firefox\//.test(ua)?"Firefox":/Safari\//.test(ua)?"Safari":"其他浏览器";
 var bv=(ua.match(/(?:Edg|Chrome|Firefox|Version)\/([\d.]+)/)||[])[1]||"";
 var os=/Windows NT 10/.test(ua)?"Windows 10/11":/Windows NT 6\.1/.test(ua)?"Windows 7"
  :/Windows/.test(ua)?"Windows":/Mac OS X/.test(ua)?"macOS"
  :/Android/.test(ua)?"安卓":/iPhone|iPad/.test(ua)?"iOS":"其他系统";
 var c=navigator.connection||{};
 var dataKB=0;try{dataKB=Math.round(JSON.stringify(S).length/102.4)/10}catch(e){}
 var tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
 return [["店铺",(S.store.name||"")+"（"+(S.store.mode||"")+"）"],
  ["系统",((S.sysBrand||{}).name||"点食成金")+" "+((S.sysBrand||{}).sub||"收银点餐系统")],
  ["电脑系统",os],["浏览器",browser+(bv?" "+bv:"")],
  ["屏幕分辨率",screen.width+" × "+screen.height],
  ["窗口大小",window.innerWidth+" × "+window.innerHeight],
  ["触摸屏",(navigator.maxTouchPoints>0?"支持（"+navigator.maxTouchPoints+" 点触控）":"不支持")],
  ["CPU 线程数",navigator.hardwareConcurrency||"未提供"],
  ["内存（约）",navigator.deviceMemory?navigator.deviceMemory+" GB":"未提供"],
  ["本系统存储剩余容量",diskInfo?fmtBytes(diskInfo.free)+"（共 "+fmtBytes(diskInfo.quota)
    +"，已用 "+fmtBytes(diskInfo.usage)+"）"
    :diskBusy?"正在读取…":diskErr?"未提供":"正在读取…"],
  ["网络状态",(navigator.onLine?"已联网":"离线")+(c.effectiveType?" · "+c.effectiveType:"")],
  ["语言 / 时区",navigator.language+(tz?" · "+tz:"")],
  ["当前时间",new Date().toLocaleString("zh-CN",{hour12:false})],
  ["桌台 / 菜品",S.tables.length+" 桌 · "+S.dishes.length+" 道菜"],
  ["账单 / 会员",S.bills.length+" 单 · "+S.members.length+" 位会员"],
  ["打印机",S.printers.length+" 台（"+S.printers.filter(function(p){return p.on}).length+" 台已连接）"],
  ["本机数据量","约 "+dataKB+" KB（存在这台电脑浏览器里）"]]}
function sysInfoHtml(){
 ensureDiskInfo();
 var pct=diskInfo&&diskInfo.quota
  ?Math.min(100,Math.round(diskInfo.usage/diskInfo.quota*1000)/10):0;
 var low=diskInfo&&diskInfo.quota&&diskInfo.free/diskInfo.quota<0.1;
 return '<h3>系统信息</h3>'
  +''
  +'<div style="background:var(--surface2);border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin-bottom:16px">'
  +'<div class="row" style="justify-content:space-between;align-items:baseline">'
  +'<span style="font-weight:700">本系统存储剩余容量</span>'
  +'<b style="font-size:26px;color:'+(low?"#c93b32":"var(--primary)")+'">'
  +(diskInfo?fmtBytes(diskInfo.free):diskErr?"未提供":"正在读取…")+'</b></div>'
  +(diskInfo?'<div style="height:12px;border-radius:99px;background:rgba(127,127,127,.22);overflow:hidden;margin:10px 0 8px">'
     +'<div style="height:100%;width:'+Math.max(pct,0.5)+'%;border-radius:99px;background:'
     +(low?"#c93b32":"linear-gradient(90deg,#b98a45,#e3c98f)")+'"></div></div>'
     +'<div class="muted">共 '+fmtBytes(diskInfo.quota)+' · 已用 '+fmtBytes(diskInfo.usage)
     +'（'+pct+'%）'+(low?' · <b style="color:#c93b32">剩余不足 10%，尽快清理</b>':"")+'</div>'
    :'<div class="muted" style="margin-top:6px">共 — · 已用 —</div>')
  +'</div>'
  +'<div class="info-grid">'
  +sysInfoRows().map(function(r){
     return '<div><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'}).join("")
  +'</div>'
  +'<p class="muted" style="margin-top:10px">上面是浏览器给本系统的存储额度；整机硬盘剩余容量看 Windows「此电脑」。</p>'
  +'<div class="row" style="margin-top:14px"><button class="btn pri" data-act="tool-sys-copy">复制系统信息</button>'
  +'<button class="btn" data-act="tool-disk-refresh">刷新存储容量</button>'
  +'<button class="btn" data-act="tool-open" data-v="remote">远程协助</button>'
  +'<button class="btn" data-act="tool-open" data-v="net">去网络测试</button></div>'}
/* ----- 清理缓存：只清浏览器缓存和临时状态，绝不动营业数据 ----- */
function cacheHtml(){
 var dataKB=0;try{dataKB=Math.round(JSON.stringify(S).length/102.4)/10}catch(e){}
 return '<h3>清理缓存</h3>'

  +'<div class="info-grid">'
  +'<div><span>营业数据</span><b>约 '+dataKB+' KB · '+S.bills.length+' 单账单</b></div>'
  +'<div><span>浏览器缓存</span><b>'+(cacheInfo?esc(cacheInfo):"—")+'</b></div>'
  +'<div><span>计算器记录</span><b>'+calcHist.length+' 条</b></div>'
  +'<div><span>截图预览</span><b>'+(shotUrl?"有 1 张":"无")+'</b></div>'
  +'</div>'
  +'<div class="row" style="margin:14px 0"><button class="btn pri big" data-act="tool-cache-clear">清理缓存</button>'
  +'<button class="btn" data-act="go" data-v="system">系统设置</button></div>'
}
/* ----- 日志导出 ----- */
function logRows(){
 var rows=[];
 if(logKind==="all"||logKind==="sys")
  logsAll().forEach(function(l){
   rows.push({t:l.t,kind:"系统日志",who:"",act:l.act,detail:l.detail||""})});
 if(logKind==="all"||logKind==="ops")
  ensureAccountOps().forEach(function(o){
   rows.push({t:today()+" "+o.time,kind:"账号操作",who:o.person+(o.role?"（"+o.role+"）":""),
    act:o.type,detail:"桌台 "+(o.table||"—")+(o.amount?" · "+money(o.amount):"")
     +(o.detail?" · "+o.detail:"")})});
 if(logKind==="all"||logKind==="print")
  (S.printFaults||[]).forEach(function(f){
   rows.push({t:f.t||"",kind:"打印故障",who:f.printer||"",
    act:f.type||"打印故障",
    detail:(f.title||"")+(f.resolved?"（已补打恢复）":"（待处理）")})});
 return rows}
function logExpHtml(){
 var rows=logRows();
 return '<h3>日志导出</h3>'
  +''
  +'<div class="tabs" style="margin:12px 0">'
  +[["all","全部日志"],["sys","系统日志"],["ops","账号操作记录"],["print","打印故障"]].map(function(t){
     return '<button data-act="tool-log-kind" data-v="'+t[0]+'" class="'
      +(logKind===t[0]?"on":"")+'" aria-pressed="'+(logKind===t[0])+'">'+t[1]+'</button>'}).join("")
  +'</div>'
  +'<div class="row" style="margin-bottom:8px"><span class="muted">共 '+rows.length+' 条'
  +(rows.length>30?"，下面显示最近 30 条，导出是全部":"")+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri" data-act="tool-log-txt">导出 txt</button>'
  +'<button class="btn" data-act="tool-log-csv">导出 CSV</button>'
  +'<button class="btn" data-act="tool-log-copy">复制日志</button></div>'
  +(rows.length?rows.slice(0,30).map(function(r){
     return '<div class="log-row"><span class="muted">'+esc(r.t)+'</span>'
      +'<span class="badge b-res">'+esc(r.kind)+'</span>'
      +(r.who?'<b>'+esc(r.who)+'</b>':"")
      +'<b>'+esc(r.act)+'</b><span class="muted grow">'+esc(r.detail)+'</span></div>'}).join("")
    :'<p class="muted">暂无日志</p>')}
/* ----- 天气：Open-Meteo 实时预报，查不到给中国天气网入口 ----- */
var WX_CODE={0:"晴",1:"晴间多云",2:"多云",3:"阴",45:"雾",48:"雾凇",51:"毛毛雨",53:"毛毛雨",
 55:"毛毛雨",56:"冻毛毛雨",57:"冻毛毛雨",61:"小雨",63:"中雨",65:"大雨",66:"冻雨",67:"冻雨",
 71:"小雪",73:"中雪",75:"大雪",77:"雪粒",80:"阵雨",81:"阵雨",82:"暴雨",85:"阵雪",86:"阵雪",
 95:"雷阵雨",96:"雷阵雨伴冰雹",99:"雷阵雨伴冰雹"};
function wxText(code){return WX_CODE[code]||"—"}
function weatherHtml(){
 var city=S.settings.weatherCity||"鞍山";
 var h='<h3>天气</h3>'
  +''
  +'<div class="row" style="margin:14px 0"><input id="wx-city" class="grow" value="'+esc(city)
  +'" placeholder="城市" aria-label="城市">'
  +'<button class="btn pri big" data-act="tool-wx-query"'+(wxBusy?" disabled":"")+">"
  +(wxBusy?"查询中…":"查天气")+'</button>'
  +toolLink("https://www.weather.com.cn/","中国天气网")+'</div>';
 if(wxErr)h+='<p style="color:#c93b32;font-weight:800">'+esc(wxErr)+'</p>';
 if(wxData){
  var c=wxData.current,d=wxData.daily;
  h+='<div class="wx-now"><div><div class="muted">'+esc(wxData.place)+' · '+wxText(c.weather_code)
   +'</div><div class="wx-temp">'+Math.round(c.temperature_2m)+'°C</div></div>'
   +'<div class="info-grid" style="flex:1;min-width:260px">'
   +'<div><span>体感温度</span><b>'+Math.round(c.apparent_temperature)+'°C</b></div>'
   +'<div><span>湿度</span><b>'+Math.round(c.relative_humidity_2m)+'%</b></div>'
   +'<div><span>风速</span><b>'+Math.round(c.wind_speed_10m)+' km/h</b></div>'
   +'<div><span>今日最高 / 最低</span><b>'+Math.round(d.temperature_2m_max[0])+'° / '
   +Math.round(d.temperature_2m_min[0])+'°</b></div>'
   +'</div></div>'
   +'<div class="wx-days">'
   +d.time.map(function(day,i){
      var dt=new Date(day+"T00:00:00");
      var wk=["周日","周一","周二","周三","周四","周五","周六"][dt.getDay()];
      return '<div class="wx-day"><span>'+(i===0?"今天":wk)+' '+(dt.getMonth()+1)+"/"+dt.getDate()
       +'</span><b>'+wxText(d.weather_code[i])+'</b>'
       +'<span>'+Math.round(d.temperature_2m_min[i])+'° ~ '+Math.round(d.temperature_2m_max[i])+'°</span>'
       +'<span>降水概率 '+(d.precipitation_probability_max[i]==null?"—"
          :d.precipitation_probability_max[i]+"%")+'</span></div>'}).join("")
   +'</div>'
   +'<p class="muted" style="margin-top:12px">'+esc(wxData.at)
   +'</p>';
 }else if(!wxBusy&&!wxErr)
  h+='<p class="muted">'+esc(city)+'</p>';
 return h}
