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
