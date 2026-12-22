/* split-deep2: modules/cashier/22-actions-c.js 第1283-1777行 (part 3/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：设备接入模块动作（原 switch 内分支原样搬出） */
function handleDeviceAct(act,el,id,ctx,t,e){
 switch(act){
  case "soft-install":{if(window.dscjTools&&dscjTools.softInstall){toast("正在下载安装包…");dscjTools.softInstall(el.getAttribute("data-v")).then(function(r){toast(r&&r.msg||"已打开安装包")})}else toast("电脑版程序里点这个自动下载安装");break}
  case "driver-run":{if(window.dscjTools&&dscjTools.driverRun){dscjTools.driverRun(el.getAttribute("data-v")).then(function(r){toast(r&&r.msg||"已打开安装包")})}else toast("电脑版程序里点这个直接装，网页版请去官网下载");break}
  case "driver-universal":{if(window.dscjTools&&dscjTools.drivers){toast("正在预装万能驱动…");dscjTools.drivers().then(function(r){toast(r&&r.msg||"预装完成")})}else toast("电脑版程序里点这个不用联网预装");break}
  case "driver-open":{var du=el.getAttribute("data-url");if(du){try{window.open(du,"_blank")}catch(e){}toast("已打开官网驱动页，下载安装后回来测试打印")}break}
 case "dev-tab":deviceTab=el.getAttribute("data-v");render();viewTop();break;
 case "dev-save":{var dk=el.getAttribute("data-k"),dd=ensureDevices(),dv=function(id){return $("#"+id).value},
   dc=function(id){return $("#"+id).checked};
   if(dk==="drawer")Object.assign(dd.drawer,{on:dc("drawer-on"),conn:dv("drawer-conn"),
    cash:dc("drawer-cash"),change:dc("drawer-change"),manual:dc("drawer-manual")});
   else if(dk==="scanner")Object.assign(dd.scanner,{on:dc("scanner-on"),conn:dv("scanner-conn"),
    mode:dv("scanner-mode"),enter:dc("scanner-enter")});
   else if(dk==="display")Object.assign(dd.display,{on:dc("display-on"),type:dv("display-type"),
    conn:dv("display-conn"),amt:dc("display-amt"),change:dc("display-change"),
    welcomeOn:dc("display-welcome-on"),welcome:dv("display-welcome").trim()||"欢迎光临"});
   else if(dk==="bigscreen")Object.assign(dd.bigscreen,{on:dc("bigscreen-on"),mode:dv("bigscreen-mode"),
    conn:dv("bigscreen-conn"),ip:$("#bigscreen-ip")?dv("bigscreen-ip").trim():dd.bigscreen.ip,res:dv("bigscreen-res"),orient:dv("bigscreen-orient"),
    content:dv("bigscreen-content"),font:dv("bigscreen-font"),theme:dv("bigscreen-theme"),
    interval:Math.min(120,Math.max(3,parseInt(dv("bigscreen-interval"),10)||10)),
    brightness:Math.min(100,Math.max(0,parseInt(dv("bigscreen-brightness"),10)||0)),volume:Math.min(100,Math.max(0,parseInt(dv("bigscreen-volume"),10)||0)),
    autoOn:dc("bigscreen-auto"),onTime:dv("bigscreen-on-time")||"08:00",offTime:dv("bigscreen-off-time")||"22:00",
    reconnect:dc("bigscreen-reconnect")});
   else if(dk==="caller")Object.assign(dd.caller,{on:dc("caller-on"),conn:dv("caller-conn"),
    volume:Math.min(100,Math.max(0,parseInt(dv("caller-volume"),10)||0)),voice:dv("caller-voice"),rate:dv("caller-rate"),
    repeat:dv("caller-repeat"),showNum:dc("caller-show-num"),showTable:dc("caller-show-table"),
    showDish:dc("caller-show-dish"),prefix:dv("caller-prefix"),suffix:dv("caller-suffix"),
    ip:dv("caller-ip"),port:dv("caller-port"),com:dv("caller-com"),baud:dv("caller-baud"),usbName:dv("caller-usb"),btName:dv("caller-bt")});
    if($("#caller-scan-qr"))voiceCallCfg().on=dc("caller-scan-qr");
   else if(dk==="card")Object.assign(dd.card,{on:dc("card-on"),type:dv("card-type"),
    conn:dv("card-conn"),auto:dc("card-auto")});
   else if(dk==="paybox")Object.assign(dd.paybox,{on:dc("paybox-on"),brand:dv("paybox-brand"),
    conn:dv("paybox-conn"),no:dv("paybox-no").trim(),wx:dc("paybox-wx"),ali:dc("paybox-ali"),
    union:dc("paybox-union")});
   else if(NEW_DEV[dk]){dd[dk].on=dc(dk+"-on");
    NEW_DEV[dk].fields.forEach(function(f){var fe=$("#"+dk+"-"+f[0]);if(!fe)return;
     if(f[2]==="switch")dd[dk][f[0]]=fe.checked;
     else if(f[2]==="num"||f[2]==="range"){
      var nv=parseFloat(fe.value);if(!isFinite(nv))nv=0;
      if(f[0]==="tmin"||f[0]==="tmax")nv=Math.min(80,Math.max(-50,nv));
      else if(/lowbat|hmax/.test(f[0]))nv=Math.min(100,Math.max(0,nv));
      else if(/warnMin|timeout|keep/.test(f[0]))nv=Math.min(240,Math.max(0,nv));
      else if(f[0]==="interval")nv=Math.min(3600,Math.max(1,nv));
      else nv=Math.min(100,Math.max(0,nv));
      dd[dk][f[0]]=nv}
     else dd[dk][f[0]]=fe.value.trim()})}
   var ifEl=$("#"+dk+"-iface");
   if(ifEl&&dd[dk]){dd[dk].iface=ifEl.value;
    ["ip","port","com","baud","bt"].forEach(function(f){
     var fe2=$("#"+dk+"-"+f);if(fe2)dd[dk][f]=fe2.value.trim()})}
   var dn=(DEVICE_LIST.filter(function(m){return m[0]===dk})[0]||[])[1]||dk;
   log("设备设置",dn);render();toast(dn+"设置已保存");break}
 case "dev-conn-test":{var ck=el.getAttribute("data-k"),cd2=ensureDevices()[ck],snap2=snapForm();
   ["iface","ip","port","com","baud","bt"].forEach(function(f){
    var fe=$("#"+ck+"-"+f);if(fe)cd2[f]=fe.value.trim()});
   var cname=(DEVICE_LIST.filter(function(m){return m[0]===ck})[0]||[])[1]||ck;
   var detail=(cd2.iface==="网口"||cd2.iface==="WiFi")?(cd2.ip?cd2.ip+":"+(cd2.port||"9100"):"")
    :cd2.iface==="串口"?cd2.com+" · "+cd2.baud
    :cd2.iface==="蓝牙"?(cd2.bt||cname+"蓝牙"):"USB";
   var ipBad=(cd2.iface==="网口"||cd2.iface==="WiFi")&&cd2.ip
    &&!/^(\d{1,3}\.){3}\d{1,3}$/.test(cd2.ip);
   var ipOct=true;if((cd2.iface==="网口"||cd2.iface==="WiFi")&&cd2.ip&&!ipBad)ipOct=cd2.ip.split(".").every(function(x){return +x<=255});
   var portN=parseInt(cd2.port,10);
   var portBad=(cd2.iface==="网口"||cd2.iface==="WiFi")&&cd2.port
    &&(!(portN>=1&&portN<=65535));
   devTest[ck+"Conn"]=!devOn(ck)?cname+"未启用"
    :(ipBad||!ipOct&&cd2.ip)?"IP地址格式不对，填如 192.168.1.100"
    :portBad?"端口不对，应在 1-65535 之间"
    :detail?cd2.iface+" · "+detail+" · 已填配置 · "+nowT():"未填IP地址";
   log("接口测试",cname+" "+devTest[ck+"Conn"]);save();render();restoreForm(snap2);
   toast(devTest[ck+"Conn"]);break}
 case "dev-test":{var tk=el.getAttribute("data-k"),td=ensureDevices();
   if(tk==="drawer"){if(td.drawer.on)openCashDrawer();
    devTest.drawer=td.drawer.on?"已发开箱指令到前台打印机 · "+nowT():"钱箱未启用";
    log("钱箱测试",devTest.drawer)}
   else if(tk==="scanner"){var code2=($("#scanner-code").value||"").trim()||"6901234567890";
    if(td.scanner.on&&handleCallQr(code2,"扫码枪")){break}
    devTest.scanner=td.scanner.on?code2:"扫码枪未启用";log("扫码测试",devTest.scanner)}
   else if(tk==="display"){devTest.display=td.display.on
     ?(td.display.welcomeOn?td.display.welcome+" · ":"")+"128.00":"客显未启用";
    log("客显测试",devTest.display)}
   else if(tk==="bigscreen"){devTest.bigscreen=td.bigscreen.on
     ?td.bigscreen.mode+" · "+td.bigscreen.content+" · "+td.bigscreen.conn+" · "+nowT():"显示大屏未启用";
    log("显示大屏测试",devTest.bigscreen)}
   else if(tk==="caller"){var cl2=td.caller;
    var cq3=S.queue.filter(function(q){return q.status==="called"});
    var wq4=S.queue.filter(function(q){return q.status==="waiting"});
    var cn=cq3.length?cq3[cq3.length-1].num:(wq4.length?wq4[0].num:1);
    var ctext=cl2.prefix+cn+cl2.suffix;
    if(cl2.on){try{var vtk=Object.keys(VOICE_TYPES).filter(function(k){return VOICE_TYPES[k].name===cl2.voice})[0];
     var vt2=VOICE_TYPES[vtk]||VOICE_TYPES.meadow,reps=parseInt(cl2.repeat,10)||1;
     var cv2=pickVoice(vtk);
     for(var ri=0;ri<reps;ri++){var u2=new SpeechSynthesisUtterance(ctext);if(cv2)u2.voice=cv2;u2.lang=vt2.lang||"zh-CN";
      u2.volume=cl2.volume/100;u2.pitch=vt2.pitch;
      u2.rate=(cl2.rate==="慢"?0.8:cl2.rate==="快"?1.25:1)*vt2.rateMul;
      speechSynthesis.speak(u2)}}catch(e){}}
    devTest.caller=cl2.on?ctext+" · "+nowT():"叫号器未启用";
    log("叫号测试",devTest.caller)}
   else if(tk==="card"){var mm=S.members[0];
    devTest.card=td.card.on&&mm?mm.cardNo+" · "+mm.name:"读卡器未启用";
    log("读卡测试",devTest.card)}
   else if(NEW_DEV[tk]){var nc=td[tk],nn=NEW_DEV[tk].name;
    if(!nc.on)devTest[tk]=nn+"未启用";
    else if(tk==="facepay")devTest[tk]="刷脸成功 · "+(S.members[0]?S.members[0].name:"会员")+" · "+money(1);
    else if(tk==="alitouch")devTest[tk]="碰一下成功 · "+money(1);
    else if(tk==="aiscale")devTest[tk]=(S.dishes[0]?S.dishes[0].name+" · ":"")
     +(Math.round((0.8+Math.random()*1.8)*100)/100).toFixed(2)+" "+nc.unit;
    else if(tk==="kds")devTest[tk]="后厨单已推送 · "+((S.tables[0]||{}).name||"")+" · "+nc.station;
    else if(tk==="kiosk")devTest[tk]="测试单已生成 · "+nowT();
    else if(tk==="queue"){devTest[tk]="模拟取号（未进真实等位队列）"}
    else if(tk==="callerid")devTest[tk]="来电 13800002222 王总 · "+nowT();
    else if(tk==="robot"){nc.battery=Math.max(0,(nc.battery||86)-1);
     devTest[tk]="送餐中 · "+((S.tables[0]||{}).name||"")+" · 电量 "+nc.battery+"%"}
    else if(tk==="lock")devTest[tk]="已开锁 · "+nc.place+" · "+nowT();
    else if(tk==="sensor"){nc.temp=Math.round((23+Math.random()*3)*10)/10;
     nc.humi=Math.round(48+Math.random()*14);
     devTest[tk]="温度 "+nc.temp+"℃ · 湿度 "+nc.humi+"%"}
    log(nn+"测试",devTest[tk])}
   else if(tk==="paybox"){var pa=parseFloat($("#paybox-amt").value)||0;
    if(!td.paybox.on){devTest.paybox="支付盒未启用";devTest.payboxState=""}
    else if(pa<=0){toast("填测试金额");break}
    else{devTest.paybox="待扫码 · "+money(pa);devTest.payboxState="waiting";devTest.payboxAmt=pa}
    log("支付盒测试",devTest.paybox)}
   else if(tk==="paybox-ok"){devTest.paybox="支付成功 · "+money(devTest.payboxAmt||0);
    devTest.payboxState="";log("支付盒测试",devTest.paybox)}
   var _dk=tk==="paybox-ok"?"paybox":tk;
   if(devTest[_dk]&&tk!=="caller"&&tk!=="scanner"&&tk!=="drawer"
    &&devTest[_dk].indexOf("未启用")<0
    &&devTest[_dk].indexOf("本地模拟")<0)
    devTest[_dk]="本地模拟 · 设备未接通："+devTest[_dk];
   render();toast(devTest[_dk]||"已测试");
   if(tk==="callerid"&&ensureDevices().callerid.on)incomingCallModal("13800002222");
   break}
 case "dns-save":{
   var presetName=$("#dns-preset").value;
   var preset=DNS_PRESETS.filter(function(p){return p[0]===presetName})[0];
   var prim=$("#dns-primary").value.trim()||(preset?preset[1]:"");
   var sec=$("#dns-secondary").value.trim()||(preset?preset[2]:"");
   S.settings.dns={name:prim?presetName:"自动获取（DHCP）",
    primary:prim,secondary:prim?sec:""};
   save();render();toast("DNS已保存："+S.settings.dns.name
    +(prim?" "+prim:""));break}
 case "dns-copy":{
   var cmdEl=$("#dns-cmd");
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(cmdEl.value).then(
     function(){toast("设置命令已复制，粘到管理员终端执行")},
     function(){cmdEl.select();toast("已选中命令，手动复制")});
   else{cmdEl.select();toast("已选中命令，手动复制")}
   break}
 case "dns-auto":{
   toast("正在测速各DNS，自动选最快…");
   var cands=DNS_PRESETS.filter(function(p){return p[3]});
   var results=[],left=cands.length;
   cands.forEach(function(p){
    httpPing(p[3],2,function(times){
     results.push({name:p[0],primary:p[1],secondary:p[2],
      ms:times.length?Math.round(times.reduce(
       function(t,v){return t+v},0)/times.length):null});
     if(--left<=0){
      results.sort(function(x,y){
       return (x.ms==null?1e9:x.ms)-(y.ms==null?1e9:y.ms)});
      S.settings.dnsResults=results;
      var best=results.filter(function(r){return r.ms!=null})[0];
      if(best){S.settings.dns={name:best.name,primary:best.primary,
        secondary:best.secondary};save();render();
       toast("已自动设置最快DNS："+best.name+" "+best.primary
        +"（"+best.ms+" ms）")}
      else{save();render();toast("DNS测速全失败，检查网络后再试")}}})});
   break}
 case "ping-preset":
   window._pingHost=el.getAttribute("data-v");render();break;
 case "ping-run":{
   var host=$("#ping-host").value.trim();
   if(!host){toast("填要连通测试的IP或网址");break}
   window._pingHost=host;window._pingOut="正在连通测试 "+host+" …";render();
   var url=/^https?:\/\//.test(host)?host
    :(/^\d+\.\d+\.\d+\.\d+$/.test(host)?"http://"+host+"/":"https://"+host+"/");
   httpPing(url,4,function(times,blocked){
    window._pingOut=blocked
     ?"ping "+host+"\n浏览器拦截：https 页面测不了局域网 http 地址，这不是设备离线。"
      +"\n在电脑 cmd 里测：ping "+host+"\n时间 "+localToday()+" "+nowT()
     :"ping "+host+"\n"+pingSummary(times,4)
      +"\n时间 "+localToday()+" "+nowT();
    render();toast(blocked?"浏览器拦截，复制 连通测试 命令到电脑测"
     :times.length?"ping通了":"ping不通")});
   break}
 case "netdev-filter":
   window._netDevFilter=el.getAttribute("data-v");render();break;
 case "netdev-add":{
   if(!Array.isArray(S.netDevices))S.netDevices=[];
   var ndName=$("#netdev-name").value.trim();
   if(!ndName){toast("填设备名称");break}
   S.netDevices.push({id:uid("nd"),name:ndName,type:$("#netdev-type").value,
    ip:$("#netdev-ip").value.trim(),place:$("#netdev-place").value.trim(),
    status:""});
   save();render();toast("设备已添加，点一键检测全部在线");break}
 case "netdev-del":
   S.netDevices=(S.netDevices||[]).filter(function(d){return d.id!==id});
   save();render();toast("设备已删除");break;
 case "netdev-test":{
   var ndIp=el.getAttribute("data-v"),ndNm=el.getAttribute("data-name");
   toast("正在测试 "+ndNm+" "+ndIp+" …");
   httpPing("http://"+ndIp+"/",2,function(times,blocked){
    toast(blocked?ndNm+" "+ndIp+"：浏览器拦截，https 页面测不了局域网，用电脑 连通测试 "+ndIp
     :ndNm+" "+ndIp+"："+pingSummary(times,2))});
   break}
 case "netdev-check-all":{
   var jobs=[];
   (S.apDevices||[]).forEach(function(a){if(a.ip)jobs.push([a.ip,
    function(on){a.status=on?"online":"offline";
     a.lastSeen=localToday()+" "+nowT()}])});
   (S.cameras||[]).forEach(function(c){if(c.ip)jobs.push([c.ip,
    function(on){c.netStatus=on?"online":"offline"}])});
   (S.printers||[]).forEach(function(p){if(p.ip)jobs.push([p.ip,
    function(on){p.netStatus=on?"online":"offline"}])});
   (S.netDevices||[]).forEach(function(d){if(d.ip)jobs.push([d.ip,
    function(on){d.status=on?"online":"offline"}])});
   if(!jobs.length){toast("没有带IP的设备可检测");break}
   toast("正在检测 "+jobs.length+" 台设备在线…");
   var leftJobs=jobs.length,blockedJobs=0;
   jobs.forEach(function(job){
    httpPing("http://"+job[0]+"/",1,function(times,blocked){
     if(blocked)blockedJobs++;else job[1](times.length>0);
     if(--leftJobs<=0){save();render();
      toast(blockedJobs
       ?"浏览器拦截：https 页面测不了局域网设备，没把设备标成离线。用本地版或电脑 连通测试 命令测"
       :"全部设备在线检测完成")}})});
   break}
 case "ap-add":{
   if(!Array.isArray(S.apDevices))S.apDevices=[];
   var apName=$("#ap-name").value.trim();
   if(!apName){toast("填AP名称");break}
   var apNumF=function(sel){var v=$(sel).value.trim();
    return v===""?null:parseFloat(v)||0};
   var apData={name:apName,brand:$("#ap-brand").value,
    place:$("#ap-place").value.trim(),ip:$("#ap-ip").value.trim(),
    band:$("#ap-band").value,channel:$("#ap-channel").value.trim(),
    rateDown:apNumF("#ap-rate-down")||0,rateUp:apNumF("#ap-rate-up")||0,
    bandwidth:apNumF("#ap-bandwidth")||0,
    latency:apNumF("#ap-latency"),loss:apNumF("#ap-loss"),
    clients:parseInt($("#ap-clients").value,10)||0,
    maxClients:parseInt($("#ap-max-clients").value,10)||0,
    trafficDown:apNumF("#ap-traffic-down")||0,
    trafficUp:apNumF("#ap-traffic-up")||0,
    signal:parseInt($("#ap-signal").value,10)||0,
    mac:$("#ap-mac").value.trim(),power:$("#ap-power").value,
    ssidStore:$("#ap-ssid-store").value.trim(),
    ssidGuest:$("#ap-ssid-guest").value.trim(),
    roam:$("#ap-roam").value,
    roamDb:$("#ap-roam-db").value.trim()};
   var apExisting=S.apDevices.filter(function(a){
    return a.id===window._apEditId})[0];
   if(apExisting){Object.assign(apExisting,apData);
    window._apEditId=null;save();render();toast("AP网络数据已保存")}
   else{apData.id=uid("ap");apData.status="offline";apData.lastSeen="";
    S.apDevices.push(apData);save();render();
    toast("AP已添加，点刷新网络情况实测延迟丢包")}
   break}
 case "ap-edit":
   window._apEditId=id;render();
   var apCardEl=document.getElementById("apCard");
   if(apCardEl)apCardEl.scrollIntoView({block:"start"});
   toast("改完点保存AP修改");break;
 case "ap-edit-cancel":
   window._apEditId=null;render();break;
 case "ap-del":
   S.apDevices=(S.apDevices||[]).filter(function(a){return a.id!==id});
   if(window._apEditId===id)window._apEditId=null;
   save();render();toast("AP已删除");break;
 case "ap-test":case "ap-refresh":{
   if(!Array.isArray(S.apDevices))S.apDevices=[];
   var targets=act==="ap-test"
    ?S.apDevices.filter(function(a){return a.id===id}):S.apDevices;
   if(!targets.length){toast("先添加AP");break}
   toast("正在实测AP在线、延迟、丢包…");
   var pending=targets.length;
   targets.forEach(function(a){
    var finishAp=function(times){
     a.status=times.length?"online":"offline";
     a.latency=times.length?Math.round(times.reduce(
      function(t,v){return t+v},0)/times.length):null;
     a.loss=Math.round((4-times.length)/4*100);
     a.lastSeen=localToday()+" "+nowT();
     if(--pending<=0){save();render();
      toast("网络情况已刷新：在线 "
       +S.apDevices.filter(function(x){return x.status==="online"}).length
       +" 台，延迟丢包已实测")}};
    if(!a.ip){finishAp([]);return}
    if(lanBlocked("http://"+a.ip+"/")){
     a.status="unknown";a.latency=null;a.loss=null;
     a.lastSeen="浏览器拦截，未实测 "+localToday()+" "+nowT();
     if(--pending<=0){save();render();
      toast("浏览器拦截：https 页面测不了局域网 AP，没标离线。用本地版或电脑 连通测试 AP 的 IP")}
     return}
    var times=[],tries=0;
    var probe=function(){
     if(tries>=4){finishAp(times);return}
     tries++;
     var t0=Date.now(),done=false;
     var ctl=window.AbortController?new AbortController():null;
     var timer=setTimeout(function(){
      if(!done){done=true;if(ctl)ctl.abort();probe()}},1500);
     fetch("http://"+a.ip+"/?t="+t0+"_"+tries,
      {mode:"no-cors",cache:"no-store",signal:ctl?ctl.signal:undefined})
      .then(function(){if(!done){done=true;clearTimeout(timer);
        times.push(Date.now()-t0);probe()}})
      .catch(function(){if(!done){done=true;clearTimeout(timer);probe()}})};
    probe()});
   break}
 }
}
/* 巨型事件分发拆分第二轮：小票设备模块动作（原 switch 内分支原样搬出） */
function handleReceiptDevAct(act,el,id,ctx,t,e){
 switch(act){
 case "scale-auto":{scaleReadReal();break}
 case "scale-zero":{scaleZeroReadback();break}
 case "weigh-add":{var d2=dishById(id),kg=Math.round(scaleToJin(parseFloat($("#weigh-kg").value)||0)*100)/100;
   if(dishPriceBad(d2)){toast(d2.name+" 价格异常，先在菜品设置改价");break}
   if(kg<=0){toast("先称重或填重量");break}
   var _maxJin=(S.settings&&+S.settings.scaleMaxJin)||600;
   if(kg>_maxJin){toast("称重超上限 "+kg+" 斤（上限 "+_maxJin+" 斤），已拦截不入单");break}
   var wdms=dishMarketState(d2,ctxMarketTable(ctx));
   if(!wdms.ok){toast(d2.name+" "+wdms.reason);break}
   addToOrder(orderOf(ctx),d2,1,"称重 "+kg+"斤",kg,null,ctxMarketTable(ctx));closeModal();render();break}
 case "scale-save":S.settings.scaleBrand=$("#scale-brand").value;S.settings.scaleConn=$("#scale-conn").value;
   S.settings.scaleUnit=$("#scale-unit").value;S.settings.scaleAuto=$("#scale-auto").checked;
   S.settings.scaleStable=$("#scale-stable").checked;S.settings.scaleTare=$("#scale-tare").checked;
   var scd=ensureDevices().scale,sif=$("#scale-iface");
   if(sif){scd.iface=sif.value;
    ["ip","port","com","baud","bt"].forEach(function(f){
     var sfe=$("#scale-"+f);if(sfe)scd[f]=sfe.value.trim()})}
   log("电子秤设置",S.settings.scaleBrand+" · "+S.settings.scaleConn+" · "+S.settings.scaleUnit);
   render();toast("电子秤设置已保存");break;
 case "scale-test":{scaleReadReal();break}
 case "scale-test-zero":{scaleZeroReadback();break}
 case "drawer-open":openCashDrawer();break;
 case "sound-record":{
   var rk=el.getAttribute("data-k");
   if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
    ||typeof MediaRecorder==="undefined"){
    toast("这台设备不支持录音，可上传音频文件");break}
   navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
    var rec=new MediaRecorder(stream),chunks=[];
    window._recorder=rec;window._recordingKind=rk;
    rec.ondataavailable=function(ev){if(ev.data.size)chunks.push(ev.data)};
    rec.onstop=function(){
     stream.getTracks().forEach(function(tr){tr.stop()});
     window._recordingKind="";window._recorder=null;
     var blob=new Blob(chunks,{type:rec.mimeType||"audio/webm"});
     if(blob.size>1500000){render();toast("录得太长了，录短一点");return}
     var fr=new FileReader();
     fr.onload=function(){
      var cfg=clickSoundCfg();
      if(!cfg.custom)cfg.custom={};
      cfg.custom[rk]={name:"录音 "+nowT(),data:fr.result};
      save();render();toast("录音已保存为音效，试听一下");
      playClickSound(rk)};
     fr.readAsDataURL(blob)};
    rec.start();render();toast("正在录音，说完点停止录制");
   }).catch(function(){toast("没拿到麦克风权限，允许后重试")});
   break}
 case "sound-record-stop":
   if(window._recorder)window._recorder.stop();
   break;
 case "sound-clear-custom":{var sc3=clickSoundCfg();
   if(sc3.custom)delete sc3.custom[el.getAttribute("data-k")];
   save();render();toast("自定义音频已清除，恢复内置音效");break}
 case "sound-save":{var sc=clickSoundCfg();
   sc.on=$("#snd-on").checked;sc.type=$("#snd-type").value;
   sc.volume=(parseInt($("#snd-vol").value,10)||0)/100;
   sc.vibrate=$("#snd-vibrate").checked;
   sc.vibrateLevel=$("#snd-vibrate-level").value;
   save();render();toast("点击音效已保存"+(sc.on?"":"（已关闭）"));break}
 case "sound-test-dish":case "sound-test-pay":case "sound-test-click":{
   var sc2=clickSoundCfg();
   sc2.on=true;sc2.type=$("#snd-type").value;
   sc2.volume=(parseInt($("#snd-vol").value,10)||0)/100;
   var tk2=act==="sound-test-dish"?"dish"
    :act==="sound-test-pay"?"pay":"click";
   sc2.vibrate=$("#snd-vibrate").checked;
   sc2.vibrateLevel=$("#snd-vibrate-level").value;
   if(sc2.type==="none")toast("音效种类：无，不出声");
   playClickSound(tk2);clickVibrate(tk2);break}
 case "ticket-field-up":case "ticket-field-down":{
   var tcF=ensureTicketCfg(ticketEditType);
   tcF.fieldCfg=tcF.fieldCfg||{};
   TICKET_FIELDS.forEach(function(x){
    var eS=document.getElementById("tkf-size-"+x[0]);
    var eT=document.getElementById("tkf-text-"+x[0]);
    var eC=document.getElementById("tk-"+x[0]);
    if(eC)tcF[x[0]]=!!eC.checked;
    var szF=eS?parseInt(eS.value,10)||0:0;
    var txF=eT?eT.value.trim():"";
    if(szF||txF)tcF.fieldCfg[x[0]]={size:szF,text:txF};
    else delete tcF.fieldCfg[x[0]]});
   var seqF=ticketFieldSeq(tcF);
   var keyF=el.getAttribute("data-v"),idxF=seqF.indexOf(keyF);
   var toF=act==="ticket-field-up"?idxF-1:idxF+1;
   if(idxF>=0&&toF>=0&&toF<seqF.length){
    var tmpF=seqF[idxF];seqF[idxF]=seqF[toF];seqF[toF]=tmpF}
   tcF.fieldSeq=seqF;save();render();break}
 case "ticket-tab":ticketEditType=el.getAttribute("data-v")||"bill";
   window._rcptOpen=true;render();
   var rcEl=document.getElementById("receiptCard");
   if(rcEl)rcEl.scrollIntoView({block:"start"});break;
 case "ticket-test-print":{
   var tt2=ticketEditType;
   enqueuePrint(ticketLabel(tt2)+" 测试",ticketSampleText(tt2),
    ensureTicketCfg(tt2).printerKind==="跟随"?"前台":ensureTicketCfg(tt2).printerKind,
    "",{ticketType:tt2,forceAlert:true});
   toast("测试单已送打印机："+ticketLabel(tt2));break}
 case "receipt-save":case "receipt-preview":{window._rcptOpen=true;
   S.store.name=$("#rp-name").value.trim()||S.store.name;
   S.store.phone=$("#rp-phone").value.trim();S.store.address=$("#rp-addr").value.trim();
   S.store.slogan="";
   var tc9=ensureTicketCfg(ticketEditType),rcfg=ensureReceiptCfg();
   function tv(id){var e=document.getElementById(id);return e?e.value:""}
   function tn(id,def){var v=parseFloat(tv(id));return isNaN(v)?def:v}
   function tb(id){var e=document.getElementById(id);return !!(e&&e.checked)}
   tc9.paper=tv("tk-paper")||"80";tc9.font=parseInt(tv("tk-font"),10)||14;
   tc9.titleFont=parseInt(tv("tk-title-font"),10)||20;
   tc9.lineHeight=Math.min(2.4,Math.max(1,tn("tk-line-height",1.6)));
   tc9.marginMm=Math.min(10,Math.max(0,tn("tk-margin",2)));
   tc9.align=tv("tk-align")||"left";tc9.separator=tv("tk-separator")||"-";
   tc9.lang=tv("tk-lang")||"zh";tc9.sortItems=tv("tk-sort")||"order";
   tc9.fieldOrder=tv("tk-field-order").trim()||tc9.fieldOrder;
   tc9.titleCustom=tv("tk-title").trim();tc9.headerText=tv("tk-header").trim();
   tc9.footerText=tv("tk-footer").trim();tc9.adText=tv("tk-ad").trim();
   tc9.storeAlign=tv("tk-store-align")||"center";
   tc9.titleAlign=tv("tk-title-align")||"center";
   tc9.titlePos=tv("tk-title-pos")||"afterStore";
   tc9.storePos=tc9.titlePos==="top"?"afterTitle":"top";
   tc9.qrSize=Math.min(260,Math.max(60,tn("tk-qr-size",118)));
   tc9.logoSize=Math.min(160,Math.max(24,tn("tk-logo-size",58)));
   tc9.qrPos=tv("tk-qr-pos")||"foot";
   tc9.printerKind=tv("tk-printer-kind")||"前台";
   tc9.copies=Math.min(9,Math.max(1,parseInt(tv("tk-copies"),10)||1));
   tc9.cut=tv("tk-cut")||"full";
   tc9.feedLines=Math.min(10,Math.max(0,parseInt(tv("tk-feed"),10)||0));
   tc9.beepTimes=Math.min(5,Math.max(0,parseInt(tv("tk-beep"),10)||0));
   tc9.delaySec=Math.max(0,parseInt(tv("tk-delay"),10)||0);
   tc9.station=tv("tk-station").trim();
   tc9.printerId=tv("tk-printer-id");
   tc9.mergeSame=tv("tk-merge-mode")!=="split";
   tc9.fieldCfg=tc9.fieldCfg||{};
   TICKET_FIELDS.forEach(function(x){
    var sz=parseInt(tv("tkf-size-"+x[0]),10)||0;
    var tx=tv("tkf-text-"+x[0]).trim();
    if(sz||tx)tc9.fieldCfg[x[0]]={size:sz,text:tx};
    else delete tc9.fieldCfg[x[0]]});
   tc9.fieldSeq=ticketFieldSeq(tc9);
   tc9.oneDishPerPaper=tb("tk-one-dish");
   tc9.moveShowItems=tb("tk-move-items");
   ["boldTitle","boldAmount","hideReturned","hideGiftPrice",
    "showStore","showLogo","showPhone","showAddr","showTail","showBillNo",
    "showSeq","showTable","showPeople","showTime","showOpenedAt","showWaiter",
    "showCashier","showMember","showPoints","showBalance","showUnitPrice",
    "showQty","showAmount","showNote","showTaste","showWeight","showDiscount",
    "showCoupon","showPromo","showServiceFee","showTax","showTableware",
    "showPackFee","showDeposit","showPaid","showChange","showPayMethod",
    "showTradeNo","showInvoice","showStation","showReprintMark",
    "showQr","showBarcode","enabled","autoPrint","drawer"].forEach(function(k){
     var idMap={boldTitle:"tk-bold-title",boldAmount:"tk-bold-amount",
      hideReturned:"tk-hide-returned",
      hideGiftPrice:"tk-hide-gift-price",autoPrint:"tk-auto"};
     tc9[k]=tb(idMap[k]||("tk-"+k))});
   /* 结账单参数同步到全局单据配置，旧预览/尾部保持一致 */
   if(ticketEditType==="bill"){
    rcfg.paper=tc9.paper;rcfg.font=tc9.font;rcfg.header=tc9.headerText;
    rcfg.footer=tc9.footerText||"谢谢光临，欢迎再来";
    rcfg.showLogo=tc9.showLogo;rcfg.showQr=tc9.showQr;
    rcfg.showPhone=tc9.showPhone;rcfg.showAddr=tc9.showAddr;
    rcfg.showTail=tc9.showTail;rcfg.logoSize=tc9.logoSize;
    rcfg.qrSize=tc9.qrSize;rcfg.lineHeight=tc9.lineHeight;
    rcfg.marginMm=tc9.marginMm;rcfg.align=tc9.align;rcfg.adText=tc9.adText}
   if(!S.sysBrand)S.sysBrand={name:"点食成金",sub:"收银点餐系统"};
   if(!brandLocked()&&$("#rp-maint"))S.sysBrand.maint=$("#rp-maint").value.trim();
   if(act==="receipt-save"){
    log("单据编辑",ticketLabel(ticketEditType)+" · "+tc9.paper+"mm · "+tc9.font+"px · "+tc9.copies+"份");
    save();render();toast(ticketLabel(ticketEditType)+"参数已保存，右边预览就是打印效果")}
   else{
    showModal("<h2>"+ticketLabel(ticketEditType)+"预览</h2>"
     +receiptHtml(ticketSampleText(ticketEditType),ticketEditType)
     +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
     +'<button class="btn teal" data-act="ticket-test-print">测试打印这张单</button></div>');renderQrs()}
   break}
 case "receipt-reset":
   S.ticketCfg=S.ticketCfg||{};
   S.ticketCfg[ticketEditType]=ticketDef(ticketEditType);
   if(ticketEditType==="bill")S.receiptCfg=Object.assign({},RECEIPT_DEF);
   log("单据恢复默认",ticketLabel(ticketEditType));
   save();render();toast(ticketLabel(ticketEditType)+"已恢复默认参数");break;
 }
}
