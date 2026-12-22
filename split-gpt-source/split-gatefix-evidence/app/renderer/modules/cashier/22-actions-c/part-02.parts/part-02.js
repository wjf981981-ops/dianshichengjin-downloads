function handleMonitorNetAct(act,el,id,ctx,t,e){
 switch(act){
 case "relay-publish":relayPublishMenu().then(function(){tqRerender()})
   .catch(function(e){toast("发布失败："+e.message)});break;
 case "relay-codes":relayGenCodes().then(function(){tqGenerated=true;tqRerender()})
   .catch(function(e){toast("生成失败："+e.message)});break;
 case "sync-now":if(!cloudToken()){toast("先云端登录再云同步");break}
   syncNow().then(function(){toast(syncMsg||"云同步完成");tqRerender()});break;
 case "term-filter":termF=el.getAttribute("data-v")||"all";render();
   var tfEl=document.getElementById("terminalMonitor");
   if(tfEl)tfEl.scrollIntoView({block:"start"});break;
 case "term-search":termQ=($("#term-q")||{}).value?$("#term-q").value.trim():"";render();
   var tsEl=document.getElementById("terminalMonitor");
   if(tsEl)tsEl.scrollIntoView({block:"start"});break;
 case "term-search-clear":termQ="";render();
   var tcEl=document.getElementById("terminalMonitor");
   if(tcEl)tcEl.scrollIntoView({block:"start"});break;
 case "term-monitor":termMonitorModal();break;
 case "term-refresh":{ensureTerminals().forEach(function(x){
    if(x.status!=="offline"){x.lastSeenSec=Math.floor(Math.random()*12);
     x.lastActiveAt=nowT();x.loggedIn=true;
     if(x.battery>0&&x.battery<100&&Math.random()<0.3)x.battery--}
    else x.lastSeenSec=(x.lastSeenSec||0)+15});
   render();var tmEl=document.getElementById("terminalMonitor");
   if(tmEl)tmEl.scrollIntoView({block:"start"});
   toast("终端在线情况已刷新");break}
 case "term-detail":termDetailModal(ensureTerminals().filter(function(x){return x.id===id})[0]);break;
 case "term-table":{var tx=ensureTerminals().filter(function(x){return x.id===id})[0];
   var tt=tx&&tx.table?S.tables.filter(function(t){return t.name===tx.table})[0]:null;
   if(!tt){toast("这台终端当前没绑定桌台");break}
   view="biz";curTable=tt.link||tt.id;render();viewTop();break}
 case "term-remind":{var rx=ensureTerminals().filter(function(x){return x.id===id})[0];
   if(!rx)break;
   log("终端提醒",rx.person+" "+(rx.status==="offline"?"提醒上线":"发提醒"));
   opLog("收银台（老板）","老板",rx.status==="offline"?"提醒上线":"发提醒",
    rx.table||"—",0,"提醒 "+rx.person+"（"+rx.code+"）");
   toast(rx.status==="offline"
     ?"已提醒 "+rx.person+" 上线（手机会收到提醒）"
     :"提醒已发到 "+rx.person+" 手机");save();break}
 case "term-toggle":{var gx=ensureTerminals().filter(function(x){return x.id===id})[0];
   if(!gx)break;
   if(gx.status!=="offline"){gx.status="offline";gx.lastSeenSec=0;
     gx.loggedIn=false;gx.lastActiveAt=nowT();
     gx.activity=gx.role==="客人扫码"?"已断开":"已下线";
     log("终端下线",gx.person+" "+gx.code);
     opLog("收银台（老板）","老板",
      gx.role==="客人扫码"?"断开会话":"强制下线",gx.table||"—",0,
      gx.person+"（"+gx.code+"）被下线");
     toast(gx.person+" 已"+(gx.role==="客人扫码"?"断开会话":"强制下线"))}
   else{gx.status="idle";gx.lastSeenSec=3;gx.loggedIn=true;gx.lastActiveAt=nowT();
     gx.activity=gx.role==="客人扫码"?"在线":"在线空闲";
     if(gx.loginAt==="—")gx.loginAt=nowT();
     log("终端上线",gx.person+" "+gx.code);
     opLog(gx.person,gx.role,"登录",gx.table||"—",0,
      gx.role==="客人扫码"?"重新扫码进入点餐":"手机重新登录点餐");
     toast(gx.person+" 已恢复在线")}
   render();var tmEl2=document.getElementById("terminalMonitor");
   if(tmEl2)tmEl2.scrollIntoView({block:"start"});break}
 case "sim-scan":{var busy=S.tables.filter(function(x){return x.status==="busy"})[0]||S.tables[0];
   announce("scan",busy.name+" 扫码下单");toast(busy.name+" 扫码下单已播报");break}
 case "sim-waiter":{var busy2=S.tables.filter(function(x){return x.status==="busy"})[0]||S.tables[0];
   announce("waiter",busy2.name+" 呼叫服务员");toast(busy2.name+" 呼叫服务员已播报");break}
 case "sim-reserve":announce("reserve","预订客人已到店");toast("预订到店已播报");break;
 case "dvr-save":{ensureDvrs();
   var dv=S.dvrs.filter(function(d){return d.id===window._dvrId})[0];
   if(!dv){dv={id:uid("dvr")};S.dvrs.push(dv);window._dvrId=dv.id}
   dv.name=$("#dvr-name").value.trim()||$("#dvr-brand").value+"录像机";
   dv.brand=$("#dvr-brand").value;dv.ip=$("#dvr-ip").value.trim();
   dv.port=parseInt($("#dvr-port").value,10)||554;
   dv.httpPort=parseInt($("#dvr-http").value,10)||80;
   dv.user=$("#dvr-user").value.trim();
   var _dp=$("#dvr-pass").value;if(_dp)dv.pass=_dp;
   dv.channels=Math.max(1,Math.min(256,
    parseInt($("#dvr-channels").value,10)||8));
   dv.rtspTpl=$("#dvr-rtsp").value.trim();
   dv.hlsTpl=$("#dvr-hls").value.trim();
   log("硬盘录像机","保存 "+dv.name+" "+dv.brand+" "+dv.ip+" "+dv.channels+"路");
   save();render();toast("录像机已保存，"+dv.channels+" 路，RTSP 已自动生成");
   break}
 case "dvr-add":ensureDvrs();
   var nd={id:uid("dvr"),name:"",brand:"海康威视",ip:"",port:554,
    httpPort:80,user:"admin",pass:"",channels:8,rtspTpl:"",hlsTpl:""};
   S.dvrs.push(nd);window._dvrId=nd.id;window._dvrBig=0;
   save();render();toast("已新增录像机，填 IP 账号密码保存");break;
 case "dvr-pick":window._dvrId=id;window._dvrBig=0;window._dvrTest="";
   render();break;
 case "dvr-del":ensureDvrs();
   S.dvrs=S.dvrs.filter(function(d){return d.id!==id});
   window._dvrId=S.dvrs.length?S.dvrs[0].id:null;window._dvrBig=0;
   save();render();toast("录像机已删除");break;
 case "dvr-grid":window._dvrGrid=el.getAttribute("data-v")==="all"
   ?"all":parseInt(el.getAttribute("data-v"),10);
   window._dvrBig=0;render();break;
 case "dvr-big":{var _ch=parseInt(el.getAttribute("data-v"),10);
   window._dvrBig=window._dvrBig===_ch?0:_ch;render();break}
 case "dvr-playback":{ensureDvrs();
   var pd=S.dvrs.filter(function(d){return d.id===window._dvrId})[0];
   if(!pd||!pd.ip){toast("先填录像机 IP 并保存");break}
   dvrPlaybackModal(pd);break}
 case "dvr-test":{ensureDvrs();
   var td=S.dvrs.filter(function(d){return d.id===window._dvrId})[0];
   if(!td||!td.ip){toast("先填录像机 IP 并保存");break}
   window._dvrTest="正在测试 "+td.ip+":"+(td.httpPort||80)+" …";render();
   (function(){
    var done=false;
    var timer=setTimeout(function(){
     if(done)return;done=true;
     window._dvrTest="未连接："+td.ip+" 网页端口无响应，检查录像机开机、网线、IP 是否同一网段";
     render()},4000);
    fetch("http://"+td.ip+":"+(td.httpPort||80)+"/",
     {mode:"no-cors",cache:"no-store"})
     .then(function(){if(done)return;done=true;clearTimeout(timer);
      window._dvrTest="录像机网页端口有响应，可点回放登录；RTSP 播放仍需 HLS 转码";
      render()})
     .catch(function(){if(done)return;done=true;clearTimeout(timer);
      window._dvrTest="未连接：浏览器连不上 "+td.ip
       +"，检查 IP/网段/录像机是否开机（https 页面连 http 设备也可能被浏览器拦截）";
      render()})})();
   break}
 case "camera-save":{ensureCameras();
   var cam=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   if(!cam){cam={id:uid("cam")};S.cameras.push(cam);window._cameraId=cam.id}
   cam.name=$("#cam-name").value.trim()||$("#cam-brand").value+"摄像头";
   cam.brand=$("#cam-brand").value;cam.place=$("#cam-place").value.trim();
   cam.serial=$("#cam-serial").value.trim();cam.ip=$("#cam-ip").value.trim();
   cam.auth=$("#cam-auth").value;
   cam.stream=$("#cam-stream").value.trim();
   cam.playback=$("#cam-playback").value.trim();
   log("监控摄像头","保存 "+cam.name+" "+cam.brand+" "+cam.auth);
   save();render();
   toast(cam.auth==="已授权"&&cam.stream
    ?"摄像头已保存，实时画面已接入"
    :"摄像头已保存，正式使用需完成摄像头授权并填播放地址");break}
 case "camera-add":ensureCameras();window._cameraId="";render();
   toast("填新摄像头信息后保存");break;
 case "camera-pick":window._cameraId=id;render();break;
 case "camera-del":ensureCameras();
   S.cameras=S.cameras.filter(function(c){return c.id!==id});
   window._cameraId=S.cameras.length?S.cameras[0].id:"";
   save();render();toast("摄像头已删除");break;
 case "camera-live":{ensureCameras();
   var lc=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   var lv=$("#camVideo");
   if(lc&&lc.stream&&lv){lv.src=lc.stream;lv.play();toast("实时画面播放中")}
   else toast("先完成摄像头授权并填实时画面地址");break}
 case "camera-playback":{ensureCameras();
   var pc=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   var pv2=$("#camVideo");
   if(pc&&pc.playback&&pv2){pv2.src=pc.playback;pv2.play();
    toast("回放 "+($("#cam-pb-date").value||"")+" "+($("#cam-pb-time").value||""))}
   else toast("先填回放地址（平台授权后返回的回放 HLS 地址）");break}
 case "camera-snapshot":{ensureCameras();
   var sv=$("#camVideo");
   var sc4=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   if(!sv||!sv.videoWidth){toast("实时画面出来后才能抓拍");break}
   try{
    var cv=document.createElement("canvas");
    cv.width=sv.videoWidth;cv.height=sv.videoHeight;
    cv.getContext("2d").drawImage(sv,0,0);
    var data=cv.toDataURL("image/jpeg",0.82);
    S.cameraSnaps.unshift({id:uid("snap"),
     name:sc4?sc4.name:"摄像头",time:localToday()+" "+nowT(),data:data});
    S.cameraSnaps=S.cameraSnaps.slice(0,30);
    var a=document.createElement("a");
    a.href=data;a.download="抓拍-"+nowT().replace(":","")+".jpg";a.click();
    log("监控抓拍",sc4?sc4.name:"摄像头");save();render();
    toast("抓拍已保存并下载");
   }catch(err){toast("抓拍失败，画面源不允许截图时请在平台里抓拍")}
   break}
 case "net-type":
   S.settings.netType=el.getAttribute("data-v");save();render();
   toast("本机连接已设为"+S.settings.netType);break;
 case "net-real-run":netRun(netTargets());break;
 case "ip-test":{
   var ip=$("#ip-test-host").value.trim();
   window._ipHost=ip;
   var parts=ip.split(".").map(function(x){return parseInt(x,10)});
   var valid=parts.length===4&&parts.every(function(x){
    return !isNaN(x)&&x>=0&&x<=255})
    &&/^\d+\.\d+\.\d+\.\d+$/.test(ip);
   if(!valid){window._ipOut="IP格式不对："+(ip||"（空）")
     +"\n正确格式如 192.168.1.64";render();break}
   var kind=parts[0]===10||(parts[0]===172&&parts[1]>=16&&parts[1]<=31)
     ||(parts[0]===192&&parts[1]===168)?"私网IP（局域网）"
     :parts[0]===127?"回环IP（本机）":"公网IP";
   window._ipOut="正在测试 "+ip+" …";render();
   httpPing("http://"+ip+"/",4,function(times,blocked){
    window._ipOut="IP "+ip+"\n类型 "+kind
     +"\n网段 "+parts[0]+"."+parts[1]+"."+parts[2]+".0/24"
     +(blocked?"\n连通 浏览器拦截：https 页面测不了局域网地址，这不是设备离线。"
       +"\n在电脑 cmd 里测：ping "+ip
      :"\n连通 "+pingSummary(times,4)
       +(times.length?"":"\n测不通：设备可能离线或没开 http 服务，用电脑 连通测试 命令再测"))
     +"\n时间 "+localToday()+" "+nowT();
    render()});
   break}
 case "ip-public":{
   window._ipOut="正在查询本机公网IP…";render();
   fetch("https://api.ipify.org?format=json",{cache:"no-store"})
    .then(function(r){return r.json()})
    .then(function(j){window._ipOut="本机公网IP "+(j.ip||"查不到")
      +"\n时间 "+localToday()+" "+nowT();render()})
    .catch(function(){window._ipOut="公网IP查询失败，检查外网";render()});
   break}
 case "ip-conflict-check":{
   var found=ipConflictList();
   window._ipFixOut=found.length
    ?"检测到 "+found.length+" 处冲突：\n"
     +found.map(function(c){return "· "+c.text}).join("\n")
     +"\n点「自动避开冲突」换空闲IP。"
    :"IP冲突检测完成：无冲突。";
   render();toast(found.length?"发现 "+found.length+" 处IP冲突":"无IP冲突");
   break}
 case "ip-conflict-fix":{
   var plan3=netPlan(),changes=[];
   if(subnetSeg(plan3.storeSubnet)===subnetSeg(plan3.guestSubnet)
    ||String(plan3.storeVlan)===String(plan3.guestVlan)){
    var usedSegs2={};
    allDeviceIps().forEach(function(d){usedSegs2[segOf(d.ip)]=true});
    var sSeg=subnetSeg(plan3.storeSubnet)||"192.168.1";
    var parts3=sSeg.split(".");
    for(var cand3=20;cand3<=250;cand3+=10){
     var seg3=parts3[0]+"."+parts3[1]+"."+cand3;
     if(seg3!==sSeg&&!usedSegs2[seg3]){
      plan3.guestSubnet=seg3+".0/24";plan3.guestGateway=seg3+".1";break}}
    if(String(plan3.storeVlan)===String(plan3.guestVlan))
     plan3.guestVlan=parseInt(plan3.storeVlan,10)+10||20;
    changes.push("客人网段改为 "+plan3.guestSubnet
     +"，客人VLAN改为 "+plan3.guestVlan)}
   var guard=0;
   while(guard++<50){
    var confs=ipConflictList().filter(function(c){return c.obj});
    var dupIps={};
    allDeviceIps().forEach(function(d){
     (dupIps[d.ip]=dupIps[d.ip]||[]).push(d)});
    var target=null;
    Object.keys(dupIps).forEach(function(ip){
     if(!target&&dupIps[ip].length>1){
      var movable=dupIps[ip].filter(function(d){return d.obj});
      if(movable.length>1||(movable.length===1
        &&dupIps[ip].length>movable.length))target=movable[movable.length-1]}});
    if(!target&&confs.length){
     var c0=confs[0];
     target=allDeviceIps().filter(function(d){return d.obj===c0.obj})[0]}
    if(!target)break;
    var used={};
    allDeviceIps().forEach(function(d){used[d.ip]=true});
    var newIp=freeStaticIp(used);
    if(!newIp){changes.push("店面网段没有空闲固定IP了");break}
    changes.push(target.name+"（"+target.type+"）"+target.obj.ip
     +" → "+newIp);
    target.obj.ip=newIp}
   var remain=ipConflictList();
   window._ipFixOut=changes.length
    ?"已自动避开：\n"+changes.map(function(c){return "· "+c}).join("\n")
     +(remain.length?"\n还剩 "+remain.length+" 处需手动处理：\n"
       +remain.map(function(c){return "· "+c.text}).join("\n")
      :"\n现在无IP冲突。")
    :(remain.length?"没有可自动避开的，剩 "+remain.length+" 处：\n"
       +remain.map(function(c){return "· "+c.text}).join("\n")
      :"本来就无IP冲突，不用避开。");
   save();render();
   toast(changes.length?"已自动避开 "+changes.length+" 处冲突":"无可自动避开的冲突");
   break}
 }
}
