/* split-deep2: modules/print/15-print-pay-tools.js 第2309-3060行 (part 4/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* ----- 远程协助：向日葵 ----- */
function remoteHtml(){
 var code=S.settings.sunloginCode||"";
 return '<h3>远程协助</h3>'
  +''
  +'<div class="row" style="margin:14px 0">'+toolLink("https://sunlogin.oray.com/download","向日葵下载",true)
  +'<button class="btn" data-act="go" data-v="service">客服</button></div>'
  +'<div class="grid2" style="margin-top:16px">'
  +'<label class="f"><span>本机识别码</span>'
  +'<input id="tool-remote-code" type="tel" aria-label="本机识别码" value="'+esc(code)+'" placeholder="" inputmode="numeric"></label>'
  +'<label class="f"><span>验证码</span>'
  +'<input id="tool-remote-pass" aria-label="验证码" value="'+esc(remotePass)+'" placeholder="验证码"></label></div>'
  +'<div class="row"><button class="btn pri" data-act="tool-remote-copy">保存识别码</button>'
  +(code?'<span class="badge b-free">已保存识别码 '+esc(code)+'</span>':"")+'</div>'}
/* ----- 输入法 ----- */
function imeHtml(){
 var cur=S.settings.ime||"pinyin";
 return '<h3>输入法</h3>'
  +'<div class="drv-grid">'
  +'<div class="drv-card"><b>搜狗输入法</b>'
  +'<div class="row" style="margin-top:12px">'+toolLink("https://shurufa.sogou.com/","搜狗输入法下载",true)+'</div></div>'
  +'<div class="drv-card"><b>微软拼音</b></div>'
  +'</div>'
  +'<h3 style="margin-top:8px">触摸输入法</h3>'
  +''
  +'<div class="row" style="margin-top:12px"><select id="ime-default" aria-label="默认输入法">'
  +[["pinyin","中文 · 全拼"],["shuangpin","中文 · 双拼"],["wubi","中文 · 五笔"],["hand","中文 · 手写"]].map(function(l){
     return '<option value="'+l[0]+'" '+(cur===l[0]?"selected":"")+">"+l[1]+"</option>"}).join("")
  +'</select><button class="btn pri" data-act="ime-save">保存默认输入法</button>'
  +'<label class="f" style="margin:0"><span>屏幕键盘</span>'
  +'<select id="screen-kb-mode" aria-label="屏幕键盘">'
  +[["auto","自动（触摸屏弹出）"],["on","总是弹出"],["off","关闭（用系统键盘）"]].map(function(o){
     return '<option value="'+o[0]+'" '+(kbScreenMode()===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<input id="ime-test-num" type="number" min="0" step="0.01" placeholder="金额" aria-label="金额小键盘测试" style="width:150px">'
  +'<input id="ime-test" class="grow" placeholder="输入" aria-label="输入法测试"></div>'}
/* ----- 解压 ----- */
function zipHtml(){
 return '<h3>解压软件</h3>'
  +''
  +'<div class="row" style="margin:14px 0">'+toolLink("https://www.7-zip.org/download.html","7-Zip 下载",true)+'</div>'
}
/* ----- IP修改：改打印机 IP ----- */
function ipPrinter(){
 return S.printers.filter(function(p){return p.id===ipSelId})[0]||S.printers[0]}
function ipHtml(){
 if(!S.printers.length)
  return '<h3>IP修改 · 打印机</h3><p class="muted">暂无打印机</p>'
   +'<div class="row"><button class="btn pri" data-act="go" data-v="printers">打印</button></div>';
 var pr=ipPrinter();ipSelId=pr.id;
 var parts=ipParts(pr.ip)||[192,168,1,101];
 var gw=pr.gateway||(parts[0]+"."+parts[1]+"."+parts[2]+".1");
 return '<h3>IP修改 · 打印机</h3>'
  +''
  +'<div class="grid2" style="margin-top:14px">'
  +'<label class="f"><span>选打印机</span><select id="tool-ip-printer" aria-label="选打印机">'
  +S.printers.map(function(p){
     return '<option value="'+p.id+'" '+(p.id===pr.id?"selected":"")+">"
      +esc((p.code?p.code+" ":"")+p.name+"（"+p.kind+"）· 现在 "+p.ip)+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>当前状态</span><input aria-label="当前状态" value="'+esc(pr.name)+" · "+esc(pr.kind)+" · "
  +(pr.on?"已连接":"未连接")+" · 端口 "+pr.port+'" readonly></label>'
  +'<label class="f"><span>新 IP 地址</span><input id="tool-ip-new" type="tel" aria-label="新 IP 地址" value="'+esc(pr.ip)
  +'" placeholder="" inputmode="decimal"></label>'
  +'<label class="f"><span>网关</span><input id="tool-ip-gw" type="tel" aria-label="网关" value="'+esc(gw)
  +'" placeholder="" inputmode="decimal"></label>'
  +'<label class="f"><span>子网掩码</span><input id="tool-ip-mask" type="tel" aria-label="子网掩码" value="'+esc(pr.mask||"255.255.255.0")+'"></label>'
  +'<label class="f"><span>端口</span><input id="tool-ip-port" aria-label="端口" type="number" value="'+pr.port+'"></label>'
  +'</div>'
  +'<div class="row"><button class="btn pri big" data-act="tool-ip-save">保存新 IP</button>'
  +'<button class="btn" data-act="printer-test" data-id="'+pr.id+'">测试打印</button>'
  +'<button class="btn" data-act="go" data-v="printers">打印</button></div>'
  +'<p class="muted" style="margin-top:14px"></p>'
  +'<h3 style="margin-top:20px">全部打印机 IP</h3>'
  +'<table class="ip-table"><tr><th>编号</th><th>名称</th><th>归类</th><th>IP : 端口</th><th>网关</th><th></th></tr>'
  +S.printers.map(function(p){
     var pp=ipParts(p.ip)||[192,168,1,1];
     return '<tr><td><b>'+esc(p.code||"未编号")+'</b></td><td>'+esc(p.name)+'</td><td>'
      +esc(p.cat||printerCat(p.kind).cat)+" · "+esc(p.kind)+'</td><td>'+esc(p.ip)+":"+p.port+'</td><td>'
      +esc(p.gateway||(pp[0]+"."+pp[1]+"."+pp[2]+".1"))+'</td>'
      +'<td><button class="mini" data-act="tool-ip-pick" data-id="'+p.id+'">改这台</button></td></tr>'}).join("")
  +'</table>'}
/* ----- 浏览器 / 音乐 / 微信 ----- */
function chromeHtml(){
 return '<h3>Google浏览器</h3>'
  +''
  +'<div class="row" style="margin:14px 0">'+toolLink("https://www.google.com/chrome/","Chrome 下载",true)+'</div>'
  +'<div class="row"><input id="tool-url" class="grow" placeholder="网址" aria-label="网址">'
  +'<button class="btn pri" data-act="tool-open-url">打开网址</button></div>'
}
function musicHtml(){
 return '<h3>音乐</h3>'
  +''
  +'<div class="row" style="margin:14px 0">'+toolLink("https://www.kugou.com","酷狗音乐",true)+'</div>'
}
function wechatHtml(){
 return '<h3>微信</h3>'
  +''
  +'<div class="row" style="margin:14px 0">'+toolLink("https://www.wechat.com/en/","微信下载",true)
  +'<button class="btn" data-act="go" data-v="service">联系客服</button></div>'
}
/* ----- 驱动 ----- */
function driverHtml(){
 return '<h3>驱动</h3>'
  +''
  +'<div class="drv-grid">'
  +'<div class="drv-card"><b>芯烨 Xprinter</b>'
  +'<div class="row" style="margin-top:12px">'+toolLink("https://www.xprinter.net/Driver_Download.html","芯烨下载",true)+'</div></div>'
  +'<div class="drv-card"><b>佳博 Gprinter</b>'
  +'<div class="row" style="margin-top:12px">'+toolLink("https://www.gprinter.net/tmqd/","佳博下载",true)+'</div></div>'
  +'<div class="drv-card"><b>得力 Deli</b>'
  +'<div class="row" style="margin-top:12px">'+toolLink("https://nbdeli.com/services/download.html","得力下载",true)+'</div></div>'
  +'<div class="drv-card"><b>爱普生 Epson</b></div>'
  +'</div>'
  +'<div class="row" style="margin-top:12px"><button class="btn" data-act="tool-open" data-v="zip">解压软件</button>'
  +'<button class="btn" data-act="tool-open" data-v="ip">IP修改</button>'
  +'<button class="btn" data-act="go" data-v="printers">打印</button></div>'}
/* ----- 网络测试：全部实测，不编数 -----
   外网目标每个连测 4 次，报每次延迟/平均/丢包；DNS 用阿里/腾讯 DoH 真查
   www.baidu.com 解析；公网IP真查 api.ipify.org。浏览器估算值单独标注。
   https 页面测局域网 http 地址会被浏览器拦截（混合内容），明说测不了，
   不把拦截说成设备离线；本地版（http/file）可直接测。 */
function lanBlocked(url){
 return location.protocol==="https:"&&/^http:\/\//i.test(String(url||""))}
function netTargets(){
 return [["百度","https://www.baidu.com/"],
  ["向日葵官网","https://sunlogin.oray.com/"],
  ["点食成金云端",CLOUD_API+"/"]]}
var netPublicIp="",netTestedAt="";
function netProbeTimes(url,tries){
 return new Promise(function(resolve){
  var times=[],n=0;
  var step=function(){
   if(n>=tries){resolve(times);return}
   n++;var t0=Date.now(),done=false;
   var ctrl=window.AbortController?new AbortController():null;
   var timer=setTimeout(function(){
    if(!done){done=true;if(ctrl)ctrl.abort();step()}},4000);
   fetch(url+(url.indexOf("?")>=0?"&":"?")+"_t="+t0+"_"+n,
    {mode:"no-cors",cache:"no-store",signal:ctrl?ctrl.signal:undefined})
   .then(function(){if(!done){done=true;clearTimeout(timer);
     times.push(Date.now()-t0);step()}})
   .catch(function(){if(!done){done=true;clearTimeout(timer);step()}})};
  step()})}
function netDnsProbe(name,url){
 var t0=Date.now();
 var ctrl=window.AbortController?new AbortController():null;
 var timer=setTimeout(function(){if(ctrl)ctrl.abort()},6000);
 return fetch(url,{cache:"no-store",headers:{"Accept":"application/dns-json"},
  signal:ctrl?ctrl.signal:undefined})
  .then(function(r){return r.json()})
  .then(function(j){clearTimeout(timer);
   var ans=(j&&j.Answer)||[];
   return{name:name,url:"查 www.baidu.com 解析",tries:1,
    times:j&&j.Status===0&&ans.length?[Date.now()-t0]:[],
    note:j&&j.Status===0?("解析成功，"+ans.length+" 条记录"
      +(ans[0]&&ans[0].data?"，如 "+ans[0].data:"")):"解析失败"}})
  .catch(function(){clearTimeout(timer);
   return{name:name,url:"查 www.baidu.com 解析",tries:1,times:[],
    note:"连不上或超时"}})}
function netResultsHtml(){
 if(!netResults)return "";
 return netResults.map(function(r){
  var okN=r.times.length,loss=Math.round((r.tries-okN)/r.tries*100);
  var avg=okN?Math.round(r.times.reduce(function(t,v){return t+v},0)/okN):0;
  return '<div class="net-row"><span class="badge '
   +(okN===r.tries?"b-free":okN?"b-busy":"b-off")+'">'
   +(okN===r.tries?"通":okN?"部分通":"不通")+'</span><b>'+esc(r.name)+'</b>'
   +'<span class="muted grow">'+esc(r.note||r.url)+'</span>'
   +(okN?'<span class="ms">'+r.times.join(" / ")+' ms · 平均 '+avg
     +' ms · 丢包 '+loss+'%</span>'
     :'<span class="muted">丢包 100%</span>')+'</div>'}).join("")}
function netHtml(){
 var c=navigator.connection||{};
 var gwIp="";
 if(S.printers.length){var pp=ipParts(S.printers[0].ip);
  if(pp)gwIp=pp[0]+"."+pp[1]+"."+pp[2]+".1"}
 var cmds="ping "+(gwIp||"192.168.1.1")+"          （测路由器通不通）\n"
  +S.printers.map(function(p){return "ping "+p.ip+"          （测"+p.name+"）"}).join("\n")
  +(S.printers.length?"\n":"")+"ping www.baidu.com     （测外网和 DNS）\n"
  +"ipconfig               （看本机 IP 和网关）";
 return '<h3>网络测试（实测）</h3>'
  +'<div class="info-grid">'
  +'<div><span>本机状态</span><b>'+(navigator.onLine?"已联网":"离线（网线/WiFi 断了）")+'</b></div>'
  +'<div><span>网络类型（浏览器提供）</span><b>'
  +esc(c.effectiveType||c.type||"未提供")+'</b></div>'
  +'<div><span>下行速度（浏览器估算）</span><b>'
  +(c.downlink?c.downlink+" Mbps":"未提供")+'</b></div>'
  +'<div><span>延迟（浏览器估算）</span><b>'
  +(c.rtt!=null?c.rtt+" ms":"未提供")+'</b></div>'
  +'<div><span>本机公网IP（实查）</span><b>'
  +esc(netPublicIp||"点开始测试查询")+'</b></div>'
  +'<div><span>上次实测</span><b>'+esc(netTestedAt||"还没测")+'</b></div>'
  +'</div>'
  +'<div class="row" style="margin:14px 0"><button class="btn pri big" data-act="tool-net-run"'
  +(netBusy?" disabled":"")+">"+(netBusy?"正在实测…":"开始实测外网")+'</button>'
  +'<input id="tool-net-host" class="grow" placeholder="网址" aria-label="要测试的网址">'
  +'<button class="btn" data-act="tool-net-custom"'+(netBusy?" disabled":"")+'>测这个网址</button></div>'
  +(netBusy?'<p class="muted">每个目标连测 4 次，正在测…</p>':netResultsHtml())
  +'<h3 style="margin-top:22px">局域网测试（路由器 / 打印机）</h3>'
  +'<p class="muted">'
  +(location.protocol==="https:"
    ?"当前是 https 页面，浏览器拦截局域网 http 地址，网页里测不了路由器和打印机（不是设备离线）。复制下面命令到电脑 cmd 里测；本地版可直接在「网络监控」里一键测。"
    :"在「网络监控」里可一键测每个设备 IP；也可复制下面命令到电脑 cmd 里测。")
  +'</p>'
  +'<div class="tool-code">'+esc(cmds)+'</div>'
  +'<div class="row"><button class="btn" data-act="tool-net-copy">复制 连通测试 命令</button>'
  +'<button class="btn" data-act="tool-open" data-v="ip">IP修改</button>'
  +'<button class="btn" data-act="go" data-v="monitor">网络监控实测</button></div>'}
function netRun(list){
 if(netBusy)return;netBusy=true;netResults=null;render();
 var jobs=list.map(function(t){
  return netProbeTimes(t[1],4).then(function(times){
   return{name:t[0],url:t[1],tries:4,times:times}})});
 jobs.push(netDnsProbe("阿里DNS解析",
  "https://dns.alidns.com/resolve?name=www.baidu.com&type=A"));
 jobs.push(netDnsProbe("腾讯DNS解析",
  "https://doh.pub/dns-query?name=www.baidu.com&type=A"));
 var ipJob=fetch("https://api.ipify.org?format=json",{cache:"no-store"})
  .then(function(r){return r.json()})
  .then(function(j){netPublicIp=j.ip||"查不到"})
  .catch(function(){netPublicIp="查不到（外网不通）"});
 Promise.all(jobs.concat([ipJob])).then(function(rs){
  netBusy=false;netResults=rs.slice(0,jobs.length);
  netTestedAt=localToday()+" "+nowT();
  var okN=netResults.filter(function(r){return r.times.length}).length;
  log("网络实测",okN+"/"+netResults.length+" 通，公网IP "+netPublicIp);
  if((view==="tools"&&toolSel==="net")||view==="monitor")render();
  toast(okN===netResults.length?"网络正常，"+okN+" 项实测全通"
   :"有 "+(netResults.length-okN)+" 项不通，看实测结果")})}
/* ----- 二维码生成：用系统内置二维码库，离线也能生 ----- */
function qrGenContent(){
 if(qrGen.type==="wifi"){
  var ssid=($("#qr-wifi-ssid")||{}).value||"",pw=($("#qr-wifi-pass")||{}).value||"";
  var enc=function(s){return s.replace(/([\\;,:"])/g,"\\$1")};
  return ssid.trim()?"WIFI:T:WPA;S:"+enc(ssid.trim())+";P:"+enc(pw)+";;":""}
 if(qrGen.type==="tel"){
  var ph=(($("#qr-tel")||{}).value||"").trim();
  return ph?"tel:"+ph:""}
 return (qrGen.text||"").trim()}
function qrGenHtml(){
 var presets=[];
 if(S.store.orderLink)presets.push(["店铺扫码点餐链接",S.store.orderLink]);
 if(S.store.memberLink)presets.push(["扫码办会员链接",S.store.memberLink]);
 return '<h3>二维码生成</h3>'
  +''
  +'<div class="tool-split"><div>'
  +'<label class="f"><span>二维码类型</span><select id="qr-type" aria-label="二维码类型">'
  +[["text","网址 / 文字"],["wifi","店内 WiFi（扫码连网）"],["tel","电话（扫码拨号）"]].map(function(t){
     return '<option value="'+t[0]+'" '+(qrGen.type===t[0]?"selected":"")+">"+t[1]+"</option>"}).join("")
  +'</select></label>'
  +(qrGen.type==="wifi"
    ?'<label class="f"><span>WiFi 名称</span><input id="qr-wifi-ssid" placeholder="" aria-label="WiFi 名称"></label>'
     +'<label class="f"><span>WiFi 密码</span><input id="qr-wifi-pass" placeholder="WiFi 密码" aria-label="WiFi 密码"></label>'
    :qrGen.type==="tel"
    ?'<label class="f"><span>电话号码</span><input id="qr-tel" type="tel" placeholder="" aria-label="电话号码"></label>'
    :'<label class="f"><span>网址或文字</span><textarea id="qr-text" rows="3" placeholder="" aria-label="网址或文字">'
     +esc(qrGen.text)+'</textarea></label>'
     +(presets.length?'<div class="row" style="margin-bottom:12px">'
       +presets.map(function(p){
          return '<button class="mini" data-act="tool-qr-preset" data-v="'+esc(p[1])+'">用'+esc(p[0])+'</button>'}).join("")
       +'</div>':""))
  +'<div class="grid2"><label class="f"><span>图片大小</span><select id="qr-size" aria-label="图片大小">'
  +[[240,"小 240px"],[320,"中 320px"],[512,"大 512px（打印贴桌）"]].map(function(s){
     return '<option value="'+s[0]+'" '+(qrGen.size===s[0]?"selected":"")+">"+s[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>码下文字</span><input id="qr-label" value="'+esc(qrGen.label)
  +'" placeholder="" aria-label="码下文字"></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="tool-qr-make">生成二维码</button>'
  +(qrGen.done?'<button class="btn" data-act="tool-qr-download">下载图片 PNG</button>'
    +'<button class="btn" data-act="tool-qr-copy">复制内容</button>':"")
  +'</div></div>'
  +'<div><div class="qrgen-box" id="qrGenBox">'
  +(qrGen.done?'<div><div data-qr="'+esc(qrGen.done)+'" data-size="'+qrGen.size+'"></div>'
     +(qrGen.label?'<div style="margin-top:12px;font-weight:700;font-size:17px;color:#191b20">'
       +esc(qrGen.label)+'</div>':"")+'</div>'
    :'<p class="muted">暂无二维码</p>')
  +'</div>'
  +(qrGen.done?'<p class="muted" style="margin-top:10px;word-break:break-all">内容：'+esc(qrGen.done)+'</p>':"")
  +'</div></div>'}
/* ----- 条码生成：EAN-13（商品码）/ Code39（货号标签） ----- */
var EAN_L=["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"],
 EAN_G=["0100111","0110011","0011011","0100001","0011101","0111001","0000101","0010001","0001001","0010111"],
 EAN_R=["1110010","1100110","1101100","1000010","1011100","1001110","1010000","1000100","1001000","1110100"],
 EAN_P=["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];
function ean13Bits(code){
 var d=String(code||"").replace(/\D/g,"");
 if(d.length===12){
  var sum=0;for(var i=0;i<12;i++)sum+=parseInt(d[i],10)*(i%2?3:1);
  d+=String((10-sum%10)%10)}
 if(d.length!==13)return null;
 var sum2=0;for(var j=0;j<12;j++)sum2+=parseInt(d[j],10)*(j%2?3:1);
 if((10-sum2%10)%10!==parseInt(d[12],10))return{err:"校验位不对，正确校验位是 "+((10-sum2%10)%10)};
 var bits="101",par=EAN_P[parseInt(d[0],10)];
 for(var k=1;k<=6;k++)bits+=(par[k-1]==="L"?EAN_L:EAN_G)[parseInt(d[k],10)];
 bits+="01010";
 for(var m=7;m<=12;m++)bits+=EAN_R[parseInt(d[m],10)];
 return{bits:bits+"101",code:d}}
var C39={"0":"NNNWWNWNN","1":"WNNWNNNNW","2":"NNWWNNNNW","3":"WNWWNNNNN","4":"NNNWWNNNW",
 "5":"WNNWWNNNN","6":"NNWWWNNNN","7":"NNNWNNWNW","8":"WNNWNNWNN","9":"NNWWNNWNN",
 "A":"WNNNNWNNW","B":"NNWNNWNNW","C":"WNWNNWNNN","D":"NNNNWWNNW","E":"WNNNWWNNN",
 "F":"NNWNWWNNN","G":"NNNNNWWNW","H":"WNNNNWWNN","I":"NNWNNWWNN","J":"NNNNWWWNN",
 "K":"WNNNNNNWW","L":"NNWNNNNWW","M":"WNWNNNNWN","N":"NNNNWNNWW","O":"WNNNWNNWN",
 "P":"NNWNWNNWN","Q":"NNNNNNWWW","R":"WNNNNNWWN","S":"NNWNNNWWN","T":"NNNNWNWWN",
 "U":"WWNNNNNNW","V":"NWWNNNNNW","W":"WWWNNNNNN","X":"NWNNWNNNW","Y":"WWNNWNNNN",
 "Z":"NWWNWNNNN","-":"NWNNNNWNW",".":"WWNNNNWNN"," ":"NWWNNNWNN","$":"NWNWNWNNN",
 "/":"NWNWNNNWN","+":"NWNNNWNWN","%":"NNNWNWNWN","*":"NWNNWNWNN"};
function code39Bits(code){
 var s=String(code||"").toUpperCase().trim();
 if(!s)return null;
 for(var i=0;i<s.length;i++)if(!C39[s[i]])
  return{err:"字符「"+s[i]+"」不能用，Code39 只支持大写字母、数字和 - . $ / + % 空格"};
 var full="*"+s+"*",bits="";
 for(var j=0;j<full.length;j++){
  var pat=C39[full[j]];
  for(var k=0;k<9;k++){
   var w=pat[k]==="W"?3:1;
   bits+=Array(w+1).join(k%2?"0":"1")}
  bits+="0"}
 return{bits:bits,code:s}}
function barcodeResult(){
 return barGen.type==="ean13"?ean13Bits(barGen.code):code39Bits(barGen.code)}
function barcodeSvg(res,label){
 var unit=3,quiet=12*unit,h=110;
 var w=res.bits.length*unit+quiet*2;
 var rects="";
 for(var i=0;i<res.bits.length;i++)
  if(res.bits[i]==="1")rects+='<rect x="'+(quiet+i*unit)+'" y="8" width="'+unit+'" height="'+h+'" fill="#111"/>';
 return '<svg viewBox="0 0 '+w+' '+(h+52)+'" width="'+Math.min(w,640)+'" role="img" aria-label="条码 '+esc(res.code)+'">'
  +'<rect width="'+w+'" height="'+(h+52)+'" fill="#fff"/>'+rects
  +'<text x="'+(w/2)+'" y="'+(h+32)+'" text-anchor="middle" font-size="21" letter-spacing="3" fill="#111" font-family="Consolas,monospace">'
  +esc(res.code)+'</text>'
  +(label?'<text x="'+(w/2)+'" y="'+(h+50)+'" text-anchor="middle" font-size="14" fill="#555">'
    +esc(label)+'</text>':"")+'</svg>'}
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
function __fsc105131(__fsL105130){
if(diskBusy||(diskInfo&&!__fsL105130.force)||(diskErr&&!__fsL105130.force))return {__r:1,v:undefined};
if(!navigator.storage||!navigator.storage.estimate){diskErr=true;return {__r:1,v:undefined};}
diskBusy=true;
}
function __fsc105132(__fsL105130){
navigator.storage.estimate().then(function(est){
  diskBusy=false;diskErr=false;
  diskInfo={quota:est.quota||0,usage:est.usage||0,
   free:Math.max(0,(est.quota||0)-(est.usage||0))};
  if(view==="tools"&&toolSel==="sysinfo")render()})
 .catch(function(){diskBusy=false;diskErr=true;
  if(view==="tools"&&toolSel==="sysinfo")render()})
}
function ensureDiskInfo(force){var __fsL105130={__this:this,__args:arguments};__fsL105130.force=force;var __hs=[__fsc105131,__fsc105132];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105130);if(__o&&__o.__r)return __o.v}}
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
function __fsp105134(__fsL105133){return (__fsL105133.geo(__fsL105133.city).then(function(p){
  if(p&&p.population)return p;
  if(/市$/.test(__fsL105133.city))return p;
  return __fsL105133.geo(__fsL105133.city+"市").then(function(p2){return p2||p})})
 .then(function(p){
  if(!p)throw new Error("没找到「"+__fsL105133.city+"」，换个城市名试试，如 鞍山");
  return fetch("https://api.open-meteo.com/v1/forecast?latitude="+p.latitude
   +"&longitude="+p.longitude
   +"&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m"
   +"&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"
   +"&timezone=auto&forecast_days=7")
  .then(function(r){return r.json()})
  .then(function(f){
   wxData={place:p.name+(p.admin1&&p.admin1!==p.name?" · "+p.admin1:""),
    current:f.current,daily:f.daily,at:new Date().toLocaleString("zh-CN",{hour12:false})}})})
 .then(function(){wxBusy=false;
  if(view==="tools"&&toolSel==="weather")render()}))}
function __fsp105135(__fsL105133){return (function(e){wxBusy=false;
  wxErr=(e&&e.message&&e.message.indexOf("没找到")===0)?e.message
   :"天气没查到（网络不通或服务忙），稍后再试，或点上面中国天气网看";
  if(view==="tools"&&toolSel==="weather")render()})}
function __fsc105136(__fsL105133){
if(wxBusy)return {__r:1,v:undefined};
__fsL105133.city=(__fsL105133.city||"").trim()||"鞍山";
S.settings.weatherCity=__fsL105133.city;
flushSave();
wxBusy=true;
wxErr="";
render();
__fsL105133.geo=(function(name){
  return fetch("https://geocoding-api.open-meteo.com/v1/search?name="
   +encodeURIComponent(name)+"&count=10&language=zh&format=json")
  .then(function(r){return r.json()})
  .then(function(g){
   var rs=(g.results||[]).filter(function(x){return x.country_code==="CN"});
   if(!rs.length)rs=g.results||[];
   rs.sort(function(a,b){return (b.population||0)-(a.population||0)});
   return rs[0]||null})});
void(__fsp105134(__fsL105133).catch(__fsp105135(__fsL105133)));
}
function wxQuery(city){var __fsL105133={__this:this,__args:arguments};__fsL105133.city=city;var __hs=[__fsc105136];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105133);if(__o&&__o.__r)return __o.v}}

/* ----- 点菜宝：各品牌对接配置 + 基站设置 + 设备登记 ----- */
var DB_BRANDS=[
 ["self","本系统服务员点餐","安卓点菜宝/手机连店内 WiFi，打开服务员点餐就能点菜下单，不用基站","不用开通，设备连上店内 WiFi 即可"],
 ["meituan","美团点菜宝","走美团/客如云云接口，订单同步到本系统","向美团开通门店接口，填门店ID和密钥"],
 ["keruyun","客如云点菜宝","走客如云云接口，菜单桌台订单同步","向客如云开通接口，填门店ID和密钥"],
 ["erweihuo","二维火点菜宝","走二维火云接口或安卓版直连 WiFi","向二维火开通接口，填门店ID和密钥"],
 ["hualala","哗啦啦点菜宝","走哗啦啦云接口，订单和会员同步","向哗啦啦开通接口，填门店ID和密钥"],
 ["aoqiwei","奥琦玮点菜宝","走奥琦玮云接口，连锁门店统一菜单","向奥琦玮开通接口，填门店ID和密钥"],
 ["tiancai","天财商龙点菜宝","走天财云接口或局域网直连收银台","向天财开通接口，或填收银台局域网地址"],
 ["kemai","科脉点菜宝","走科脉云接口或局域网直连","向科脉开通接口，填门店ID和密钥"],
 ["yinbao","银豹点菜宝","走银豹云接口，订单同步","向银豹开通接口，填门店ID和密钥"],
 ["sixun","思迅点菜宝","走思迅云接口或局域网直连","向思迅开通接口，填门店ID和密钥"],
 ["meiwei","美味不用等","等位和点菜数据同步","向美味不用等开通接口，填门店ID和密钥"],
 ["candao","餐道点菜宝","走餐道云接口，外卖堂食一起同步","向餐道开通接口，填门店ID和密钥"],
 ["lemeng","乐檬点菜宝","走乐檬云接口","向乐檬开通接口，填门店ID和密钥"],
 ["zhangbei","掌贝点菜宝","走掌贝云接口","向掌贝开通接口，填门店ID和密钥"],
 ["weimob","微盟智慧餐饮","走微盟云接口，小程序订单同步","向微盟开通接口，填门店ID和密钥"],
 ["youzan","有赞点菜宝","走有赞云接口","向有赞开通接口，填门店ID和密钥"],
 ["jiabo","佳博点菜宝","RF433 基站或 WiFi 版直连，基站接本机串口/网口","在下面基站设置里填基站 IP 或串口"],
 ["boyu","博宇点菜宝","RF433 基站接本机串口，频道和点菜宝一致","在下面基站设置里选串口和频道"],
 ["android","通用安卓点菜宝","连店内 WiFi，打开服务员点餐或装点菜应用","不用开通，连上 WiFi 即可"],
 ["rf433","通用 RF433 点菜宝","基站接本机串口/网口，点菜宝和基站同频道","在下面基站设置里填串口/IP 和频道"]];
var dbBrandSel="self";
function ensureDianbao(){
 if(!S.dianbao)S.dianbao={};
 var d=S.dianbao;
 if(!d.base)d.base={type:"wifi",ssid:"",ip:"192.168.1.10",port:8899,
  channel:"1",com:"COM3",baud:"9600",power:"高"};
 if(!d.brands)d.brands={};
 if(!Array.isArray(d.devices))d.devices=[];
 return d}

/* 点菜宝通用协议：市面基本就这几类——RF433/串口帧、WiFi TCP JSON、HTTP 接口。
   帧格式：AA 55 | 长度 | 设备号 | 命令 | 数据… | 校验（异或/累加）| 0D 0A */
var DB_CMDS=[["01","开台"],["02","点菜下单"],["03","加菜"],["04","退菜"],
 ["05","催菜"],["06","结账"],["07","叫服务员"],["08","查账单"],
 ["09","转台"],["0A","并台"],["0B","等位取号"],["0C","心跳"]];
function dbCmdName(c){
 var hit=DB_CMDS.filter(function(x){return x[0]===c})[0];
 return hit?hit[1]:"未知命令"}
function dbHexBytes(hex){
 var clean=String(hex||"").replace(/[^0-9a-fA-F]/g,"");
 if(clean.length%2)clean+="0";
 var out=[];
 for(var i=0;i<clean.length;i+=2)out.push(parseInt(clean.slice(i,i+2),16));
 return out}
function dbBytesHex(bytes){
 return bytes.map(function(b){
  return b.toString(16).toUpperCase().padStart(2,"0")}).join(" ")}
function dbChecksum(bytes,mode){
 var v=0;
 bytes.forEach(function(b){v=mode==="sum"?(v+b)&255:v^b});
 return v}
function dbBuildFrame(dev,cmd,dataHex,mode){
 var data=dbHexBytes(dataHex||"");
 var body=[dev&255,parseInt(cmd,16)].concat(data);
 var frame=[0xAA,0x55,body.length+1].concat(body);
 frame.push(dbChecksum(frame.slice(2),mode));
 frame.push(0x0D,0x0A);
 return frame}
function dbParseFrame(hex,mode){
 var b=dbHexBytes(hex);
 if(b.length<7)return{ok:false,msg:"帧太短，至少要有帧头、长度、设备号、命令、校验和帧尾"};
 if(b[0]!==0xAA||b[1]!==0x55)return{ok:false,msg:"帧头不对，应是 AA 55"};
 var len=b[2];
 if(b.length<len+5)return{ok:false,msg:"长度不够，长度位是 "+len+"，实际字节 "+b.length};
 var dev=b[3],cmd=b[4].toString(16).toUpperCase().padStart(2,"0");
 var data=b.slice(5,2+len);
 var chk=b[2+len];
 var calc=dbChecksum(b.slice(2,2+len),mode);
 var tailOk=b[3+len]===0x0D&&b[4+len]===0x0A;
 return{ok:chk===calc&&tailOk,dev:dev,cmd:cmd,cmdName:dbCmdName(cmd),
  data:dbBytesHex(data),chkOk:chk===calc,tailOk:tailOk,
  msg:(chk===calc?"校验对":"校验不对，算出 "+calc.toString(16).toUpperCase().padStart(2,"0"))
   +(tailOk?"，帧尾对":"，帧尾不对，应是 0D 0A")}}
function dbOrderJson(table,items,waiter){
 return JSON.stringify({cmd:"order",table:table,waiter:waiter||"",
  items:items,ts:Date.now()},null,2)}
