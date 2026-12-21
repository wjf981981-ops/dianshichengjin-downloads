/* 点食成金主脚本模块 16-devices-monitor.js：设备/网段/监控/桌码（原 index.html 43178-44987 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 设备 ---------- */
var SCALE_BRANDS=["顶尖","大华","梅特勒-托利多","香山","凯丰","商米","美团","客如云"];
var SCALE_UNITS={"斤":1,"公斤":2,"克":0.002,"两":0.1};
function scaleUnit(){return SCALE_UNITS[S.settings.scaleUnit]?S.settings.scaleUnit:"斤"}
function scaleToJin(v){return v*(SCALE_UNITS[scaleUnit()]||1)}
function scaleFromJin(j){return j/(SCALE_UNITS[scaleUnit()]||1)}

var deviceTab="scale",devTest={};
var NEW_DEV={
 label:{name:"标签打印机",test:"测试标签打印",fields:[
  ["size","标签尺寸","sel",["40×30","50×30","60×40","80×50"],"40×30"],
  ["conn","连接方式","sel",["USB","网口","蓝牙"],"USB"],
  ["copies","打印份数","num",1],
  ["barcode","打印条码","switch",true],
  ["price","打印价格","switch",true]]},
 facepay:{name:"刷脸支付",test:"测试刷脸",fields:[
  ["brand","品牌","sel",["微信刷脸","支付宝刷脸","银联刷脸"],"微信刷脸"],
  ["no","设备号","text","设备号",""],["live","活体检测","switch",true],
  ["confirm","刷脸后确认金额","switch",true],["member","会员自动识别","switch",true]]},
 alitouch:{name:"支付宝碰一下",test:"测试碰一下",fields:[
  ["no","设备号","text","设备号",""],["pay","碰一下收款","switch",true],
  ["coupon","优惠券核销","switch",true],["place","位置","text","收银台","收银台"]]},
 aiscale:{name:"AI智能秤",test:"测试称重",fields:[
  ["brand","品牌","sel",["顶尖","大华","商米","美团","客如云"],"顶尖"],
  ["ai","AI识别菜品","switch",true],["autoprice","自动计价","switch",true],
  ["unit","称重单位","sel",["斤","公斤","克"],"斤"],["label","打印标签","switch",true]]},
 kds:{name:"后厨KDS屏",test:"测试推送",fields:[
  ["station","档口","sel",["热菜","凉菜","面点","烧烤","全部"],"全部"],
  ["mode","显示模式","sel",["订单模式","菜品模式"],"订单模式"],
  ["warnMin","档口预警（分钟）","num",8],
  ["timeout","超时提醒（分钟）","num",10],
  ["timeoutRed","超时变红","switch",true],
  ["urgeVoice","催菜语音提醒","switch",true],
  ["done","完成划菜","switch",true],
  ["voice","语音提醒","switch",true],["volume","音量","range",60]]},
 kiosk:{name:"自助点餐机",test:"测试下单",fields:[
  ["place","位置","text","大厅","大厅"],["wx","微信支付","switch",true],
  ["ali","支付宝","switch",true],["face","刷脸支付","switch",true],
  ["printnum","取餐号打印","switch",true],["ad","广告轮播","switch",true],
  ["interval","轮播间隔（秒）","num",10]]},
 queue:{name:"等位取号机",test:"测试取号",fields:[
  ["mode","取号方式","sel",["触摸取号","扫码取号","刷卡取号"],"触摸取号"],
  ["print","打印号票","switch",true],["showwait","等候人数显示","switch",true],
  ["keep","过号保留（分钟）","num",5],["voice","语音叫号","switch",true]]},
 callerid:{name:"来电显示盒",test:"测试来电",fields:[
  ["line","线路","sel",["座机","手机","双线"],"座机"],["popup","来电弹屏","switch",true],
  ["member","自动查会员","switch",true],["record","通话录音","switch",false],
  ["volume","音量","range",70]]},
 robot:{name:"送餐机器人",test:"测试送餐",extra:{battery:86},fields:[
  ["brand","品牌","sel",["擎朗","普渡","高仙","猎户星空"],"擎朗"],
  ["no","机器人编号","text","机器人编号",""],
  ["mode","送餐模式","sel",["送餐","回盘","巡游"],"送餐"],
  ["voice","到桌语音","switch",true],["lowbat","电量提醒（%）","num",20],
  ["avoid","避障灵敏度","sel",["低","中","高"],"中"]]},
 lock:{name:"智能门锁",test:"测试开锁",fields:[
  ["place","位置","sel",["大门","后门","仓库","办公室"],"大门"],
  ["finger","指纹开锁","switch",true],["pwd","密码开锁","switch",true],
  ["cardsw","刷卡开锁","switch",true],["phone","手机开锁","switch",true],
  ["autolock","自动上锁","switch",true],["temp","临时密码","switch",true],
  ["lowbat","低电量提醒","switch",true]]},
 sensor:{name:"温湿度传感器",test:"测试读取",extra:{temp:24.5,humi:55},fields:[
  ["place","位置","sel",["大厅","后厨","冷库","仓库"],"后厨"],
  ["tmax","温度上限（℃）","num",30],["tmin","温度下限（℃）","num",0],
  ["hmax","湿度上限（%）","num",70],["alarm","超限报警","switch",true],
  ["interval","采集间隔（分钟）","num",5]]}};
var DEV_IFACES={scale:["USB","网口","蓝牙","串口","WiFi"],drawer:["USB","串口","网口"],
 scanner:["USB","蓝牙","WiFi","串口"],display:["USB","串口","网口"],
 bigscreen:["网口","WiFi","USB"],caller:["USB","蓝牙","网口","WiFi"],
 card:["USB","蓝牙","串口","网口"],paybox:["USB","蓝牙","网口","WiFi"],
 facepay:["USB","网口","WiFi","蓝牙"],alitouch:["USB","网口","WiFi","蓝牙"],
 aiscale:["USB","网口","WiFi","蓝牙","串口"],kds:["网口","WiFi","USB"],
 kiosk:["网口","WiFi","USB"],queue:["USB","网口","WiFi","蓝牙"],
 callerid:["USB","串口","网口"],robot:["WiFi","网口","蓝牙"],
 lock:["蓝牙","WiFi","网口"],sensor:["WiFi","蓝牙","网口","USB"],
 camera:["网口","WiFi"]};
function ensureDevices(){
 var d=S.settings.devices||(S.settings.devices={});
 var def={
  drawer:{on:true,conn:"打印机驱动",cash:true,change:true,manual:true},
  scanner:{on:true,conn:"USB",mode:"键盘模式",enter:true},
  display:{on:true,type:"VFD客显",conn:"USB",amt:true,change:true,welcomeOn:true,welcome:"欢迎光临"},
  bigscreen:{on:true,mode:"后厨大屏",conn:"HDMI",ip:"",res:"1920×1080",orient:"横屏",
   content:"后厨单",font:"大",theme:"黑金",interval:10,brightness:80,volume:50,
   autoOn:true,onTime:"08:00",offTime:"22:00",reconnect:true},
  caller:{on:true,conn:"USB",ip:"",port:"9100",com:"COM1",baud:"9600",usbName:"",btName:"",volume:70,voice:"小助手",rate:"正常",repeat:"2次",
   showNum:true,showTable:true,showDish:false,prefix:"请",suffix:"号取餐"},
  card:{on:true,type:"会员卡读卡器",conn:"USB",auto:true},
  paybox:{on:true,brand:"微信支付盒",conn:"USB",no:"",wx:true,ali:true,union:false},
  camera:{on:true,iface:"网口",ip:"",port:"",com:"COM1",baud:"9600",bt:""}};
 Object.keys(NEW_DEV||{}).forEach(function(k){var o={on:true};
  NEW_DEV[k].fields.forEach(function(f){o[f[0]]=(f[2]==="sel"||f[2]==="text")?f[4]:f[3]});
  Object.assign(o,NEW_DEV[k].extra||{});def[k]=o});
 Object.keys(def).forEach(function(k){d[k]=Object.assign({},def[k],d[k]||{})});
 Object.keys(DEV_IFACES||{}).forEach(function(k){
  d[k]=Object.assign({iface:DEV_IFACES[k][0],ip:"",port:"",com:"COM1",baud:"9600",bt:""},d[k]||{});
  if(DEV_IFACES[k].indexOf(d[k].iface)<0)d[k].iface=DEV_IFACES[k][0]});
 if(d.caller){d.caller.voice="小助手";if(/^[123]$/.test(d.caller.repeat||""))d.caller.repeat+="次"}
 return d}
var DEV_CATS=[["打印设备",[["printer","打印机"]]],
 ["收银设备",[["drawer","钱箱"],["scanner","扫码枪"],["display","客显"],["card","读卡器"],["paybox","支付盒"],["facepay","刷脸支付"],["alitouch","支付宝碰一下"],["kiosk","自助点餐机"]]],
 ["称重设备",[["scale","电子秤"],["aiscale","AI智能秤"]]],
 ["后厨设备",[["kds","后厨KDS屏"],["bigscreen","显示大屏"],["caller","叫号器"],["queue","等位取号机"],["robot","送餐机器人"]]],
 ["网络设备",[["netmon","网络监控"],["callerid","来电显示盒"],["lock","智能门锁"],["sensor","温湿度传感器"]]]];
var DEVICE_LIST=[["scale","电子秤","scale"],["aiscale","AI智能秤","aiscale"],
 ["drawer","钱箱","drawer"],["scanner","扫码枪","barcode"],
 ["display","客显","display"],["bigscreen","显示大屏","bigscreen"],["kds","后厨KDS屏","kds"],
 ["caller","叫号器","caller"],["queue","等位取号机","queue"],["kiosk","自助点餐机","kiosk"],
 ["card","读卡器","cardreader"],["paybox","支付盒","paybox"],["facepay","刷脸支付","facepay"],
 ["alitouch","支付宝碰一下","alitouch"],["callerid","来电显示盒","callerid"],
 ["robot","送餐机器人","robot"],["lock","智能门锁","lock"],["sensor","温湿度传感器","sensor"]];
function devOn(k){if(k==="scale"||k==="printer"||k==="netmon")return true;if(k==="camera")return !!(S.cameras&&S.cameras.length);return ensureDevices()[k].on}
function devSel(id,label,opts,val){
 return '<label class="f"><span>'+label+'</span><select id="'+id+'">'
  +opts.map(function(o){return '<option value="'+esc(o)+'" '+(val===o?"selected":"")+">"+esc(o)+"</option>"}).join("")
  +"</select></label>"}
function devSwitch(id,label,on){
 return '<label class="switch"><input type="checkbox" id="'+id+'" '+(on?"checked":"")+'> '+label+"</label>"}
function devRange(id,label,val){
 return '<label class="f"><span>'+label+' <b id="'+id+'-v">'+val+'</b></span>'
  +'<input type="range" id="'+id+'" aria-label="'+label+'" min="0" max="100" step="1" value="'+val+'"></label>'}
function devResult(k){
 return devTest[k]?'<div class="info-grid" style="margin-top:14px"><div><div class="l">测试结果</div><div class="v">'+esc(devTest[k])+"</div></div></div>":""}
function devIface(k){
 var cfg=ensureDevices()[k],avail=DEV_IFACES[k]||["USB"];
 var h='<h3 style="margin-top:18px">接口设置</h3>'
  +devSel(k+"-iface","接口类型",avail,cfg.iface);
 if(cfg.iface==="网口"||cfg.iface==="WiFi"){
  h+='<div class="grid2"><label class="f"><span>IP地址</span><input id="'+k+'-ip" value="'
   +esc(cfg.ip)+'" placeholder="192.168.1.100"></label>'
   +'<label class="f"><span>端口</span><input id="'+k+'-port" type="number" value="'
   +esc(cfg.port)+'" placeholder="9100"></label></div>'}
 else if(cfg.iface==="串口"){
  h+='<div class="grid2">'+devSel(k+"-com","COM口",
    ["COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8"],cfg.com)
   +devSel(k+"-baud","波特率",["2400","4800","9600","19200","38400","57600","115200"],cfg.baud)+"</div>"}
 else if(cfg.iface==="蓝牙"){
  h+='<label class="f"><span>蓝牙名称</span><input id="'+k+'-bt" value="'+esc(cfg.bt)
   +'" placeholder="蓝牙名称"></label>'}
 h+='<div class="row"><button class="btn big" data-act="dev-conn-test" data-k="'+k+'">连接测试</button></div>';
 if(devTest[k+"Conn"])h+='<div class="info-grid" style="margin-top:12px"><div><div class="l">接口测试</div><div class="v">'
  +esc(devTest[k+"Conn"])+"</div></div></div>";
 return h}
function snapForm(){var m={};
 document.querySelectorAll("input[id],select[id],textarea[id]").forEach(function(el){
  m[el.id]=el.type==="checkbox"?el.checked:el.value});return m}
function restoreForm(m){Object.keys(m).forEach(function(id){
 var el=document.getElementById(id);if(!el)return;
 if(el.type==="checkbox")el.checked=m[id];else el.value=m[id];
 var lb=document.getElementById(id+"-v");
 if(lb&&el.type==="range")lb.textContent=el.value})}
function vNewDev(k){
 var spec=NEW_DEV[k],cfg=ensureDevices()[k];
 var fields=spec.fields.map(function(f){
  var id=k+"-"+f[0];
  if(f[2]==="switch")return devSwitch(id,f[1],cfg[f[0]]);
  if(f[2]==="sel")return devSel(id,f[1],f[3],cfg[f[0]]);
  if(f[2]==="range")return devRange(id,f[1],cfg[f[0]]);
  if(f[2]==="num")return '<label class="f"><span>'+f[1]+'</span><input id="'+id
   +'" type="number" value="'+cfg[f[0]]+'"></label>';
  return '<label class="f"><span>'+f[1]+'</span><input id="'+id+'" value="'
   +esc(cfg[f[0]])+'" placeholder="'+esc(f[3]||"")+'"></label>'}).join("");
 return '<div class="cols"><div class="card"><h3>'+spec.name+"设置</h3>"
  +devSwitch(k+"-on","启用"+spec.name,cfg.on)+fields+devIface(k)
  +'<button class="btn pri big" data-act="dev-save" data-k="'+k+'" style="margin-top:14px">保存'
  +spec.name+"设置</button></div>"
  +'<div class="card"><h3>'+spec.name+'测试 <span class="badge '+(cfg.on?"b-free":"b-off")+'">'
  +(cfg.on?"已启用":"未启用")+"</span></h3>"
  +'<div class="info-grid"><div><div class="l">连接状态</div><div class="v">'
  +(k==="kds"?(typeof kdsLanBridge==="function"&&kdsLanBridge()?"局域网桥已连接"
    :(typeof cloudToken==="function"&&cloudToken()?"云中继推送中 · 独立端待确认":"未接通 · 独立KDS端未连接"))
    :(cfg.on?"已启用":"未启用"))+'</div></div><div><div class="l">接口</div><div class="v">'
  +esc(cfg.iface)+"</div></div>"
  +(k==="sensor"?'<div><div class="l">温度（模拟读数 · 未接通）</div><div class="v">'+cfg.temp
     +'℃</div></div><div><div class="l">湿度（模拟读数 · 未接通）</div><div class="v">'+cfg.humi+"%</div></div>"
    :k==="robot"?'<div><div class="l">电量（模拟读数 · 未接通）</div><div class="v">'+cfg.battery+"%</div></div>":"")
  +"</div>"
  +'<div class="row" style="margin-top:14px"><button class="btn teal big" data-act="dev-test" data-k="'
  +k+'">'+spec.test+"</button></div>"
  +devResult(k)+"</div></div>"}
/* 监控摄像头：海康 / 大华 / 萤石 / 乐橙，正式接入需摄像头与平台授权 */
function ensureCameras(){
 if(!Array.isArray(S.cameras))S.cameras=[];
 if(!Array.isArray(S.cameraSnaps))S.cameraSnaps=[];
 return S.cameras}
function vCamera(){
 ensureCameras();
 var cur=S.cameras.filter(function(c){
  return c.id===window._cameraId})[0]||S.cameras[0]||null;
 if(cur)window._cameraId=cur.id;
 var h='<div class="card" style="border:1px solid rgba(201,168,106,.65)">'
  +'<h3>监控摄像头对接</h3>'
  +'<p class="muted" style="margin-top:0">支持海康威视、大华、萤石、乐橙。'
  +'正式接入需摄像头授权：先在对应平台（萤石开放平台 / 乐橙开放平台 / 海康大华平台）'
  +'完成设备授权，拿到可播放的 HLS 地址填到下面，实时画面、回放、抓拍才能用。'
  +'RTSP 地址浏览器不能直接播，需平台转 HLS。不要把摄像头密码写进播放地址发给别人。</p>'
  +'<div class="cols">'
  +'<label class="f"><span>摄像头名称</span><input id="cam-name" value="'
  +esc(cur?cur.name:"")+'" placeholder="如 收银台摄像头"></label>'
  +'<label class="f"><span>品牌</span><select id="cam-brand">'
  +["海康威视","大华","萤石","乐橙"].map(function(b){
    return "<option "+(cur&&cur.brand===b?"selected":"")+">"+b+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>位置</span><input id="cam-place" value="'
  +esc(cur?cur.place:"")+'" placeholder="收银台 / 大厅 / 后厨"></label>'
  +'<label class="f"><span>设备序列号</span><input id="cam-serial" value="'
  +esc(cur?cur.serial:"")+'" placeholder="平台授权的设备序列号"></label>'
  +'<label class="f"><span>IP地址</span><input id="cam-ip" value="'
  +esc(cur?cur.ip:"")+'" placeholder="192.168.1.64"></label>'
  +'<label class="f"><span>授权状态</span><select id="cam-auth">'
  +["未授权","已授权"].map(function(a){
    return "<option "+(cur&&cur.auth===a?"selected":"")+">"+a+"</option>"}).join("")
  +'</select></label></div>'
  +'<label class="f"><span>实时画面地址（授权后平台给的 HLS 播放地址）</span>'
  +'<input id="cam-stream" value="'+esc(cur?cur.stream:"")+'" placeholder="https://…/live.m3u8"></label>'
  +'<label class="f"><span>回放地址（平台回放 HLS 地址，可空）</span>'
  +'<input id="cam-playback" value="'+esc(cur?cur.playback:"")+'" placeholder="https://…/playback.m3u8"></label>'
  +'<div class="row"><button class="btn pri big" data-act="camera-save">保存摄像头</button>'
  +'<button class="btn big" data-act="camera-add">新增摄像头</button>'
  +(cur?'<button class="btn danger" data-act="camera-del" data-id="'+cur.id+'">删除</button>':"")
  +'</div>'
  +(S.cameras.length?'<div class="row" style="margin-top:12px">'
   +S.cameras.map(function(c){
     return '<button class="btn'+(cur&&c.id===cur.id?" pri":"")
      +'" data-act="camera-pick" data-id="'+c.id+'">'
      +esc(c.name||c.brand)+" · "+esc(c.place||"")+" · "+esc(c.auth||"未授权")
      +"</button>"}).join("")+"</div>":"")
  +'</div>';
 h+='<div class="cols"><div class="card"><h3>实时画面'
  +(cur?' · '+esc(cur.name||cur.brand):"")+'</h3>'
  +(cur&&cur.stream
   ?'<video id="camVideo" controls autoplay muted playsinline '
    +'style="width:100%;aspect-ratio:16/9;background:#000;border-radius:14px" src="'
    +esc(cur.stream)+'"></video>'
   :'<div style="aspect-ratio:16/9;display:grid;place-items:center;background:#141519;'
    +'color:#e8cf9e;border-radius:14px;text-align:center;padding:20px">'
    +'暂无实时画面<br><span style="color:rgba(245,241,230,.6);font-size:13.5px">'
    +'完成摄像头授权后填 HLS 播放地址保存，这里显示实时画面</span></div>')
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="camera-snapshot">抓拍</button>'
  +'<button class="btn big" data-act="camera-live">看实时</button></div></div>';
 h+='<div class="card"><h3>录像回放</h3>'
  +'<div class="cols"><label class="f"><span>回放日期</span>'
  +'<input id="cam-pb-date" type="date" value="'+localToday()+'"></label>'
  +'<label class="f"><span>回放时间</span>'
  +'<input id="cam-pb-time" type="time" value="'+nowT()+'"></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="camera-playback">播放回放</button></div>'
  +'<p class="muted">回放按上面保存的回放地址播放；平台按时间查录像需在授权平台开通回放接口，'
  +'把平台返回的回放地址填进来。</p>'
  +'<h3 style="margin-top:18px">抓拍记录（'+S.cameraSnaps.length+'）</h3>'
  +(S.cameraSnaps.length?'<div class="row">'
   +S.cameraSnaps.slice(0,12).map(function(sn){
     return '<figure style="margin:0;width:150px"><img src="'+esc(sn.data)
      +'" alt="抓拍 '+esc(sn.time)+'" style="width:150px;height:90px;object-fit:cover;border-radius:10px">'
      +'<figcaption class="muted" style="font-size:12px">'+esc(sn.name)+" "+esc(sn.time)
      +'</figcaption></figure>'}).join("")+"</div>"
   :'<p class="muted">暂无抓拍，实时画面出来后点抓拍。</p>')
  +'</div></div>';
 return h}
/* 网络监控：DNS / 无线有线 / 延迟 / 连通测试 / IP 测试 */
var DNS_PRESETS=[
 ["自动获取（DHCP）","","",""],
 ["阿里DNS","223.5.5.5","223.6.6.6",
  "https://dns.alidns.com/resolve?name=www.baidu.com&type=A"],
 ["腾讯DNS","119.29.29.29","119.28.28.28",
  "https://doh.pub/dns-query?name=www.baidu.com&type=A"],
 ["114DNS","114.114.114.114","114.114.115.115",""],
 ["Cloudflare","1.1.1.1","1.0.0.1",
  "https://cloudflare-dns.com/dns-query?name=www.baidu.com&type=A"],
 ["Google","8.8.8.8","8.8.4.4",
  "https://dns.google/resolve?name=www.baidu.com&type=A"]];
function curDns(){
 if(!S.settings.dns)S.settings.dns={name:"自动获取（DHCP）",primary:"",secondary:""};
 return S.settings.dns}
function dnsCmd(){
 var d=curDns();
 if(!d.primary)return 'netsh interface ip set dns name="以太网" dhcp\n'
  +'netsh interface ip set dns name="WLAN" dhcp';
 return 'netsh interface ip set dns name="以太网" static '+d.primary+'\n'
  +(d.secondary?'netsh interface ip add dns name="以太网" '+d.secondary+' index=2\n':"")
  +'netsh interface ip set dns name="WLAN" static '+d.primary+'\n'
  +(d.secondary?'netsh interface ip add dns name="WLAN" '+d.secondary+' index=2':"")}
function httpPing(url,tries,done){
 if(lanBlocked(url)){done([],true);return}
 var times=[],n=0;
 var step=function(){
  if(n>=tries){done(times);return}
  n++;var t0=Date.now(),finished=false;
  var ctl=window.AbortController?new AbortController():null;
  var timer=setTimeout(function(){
   if(!finished){finished=true;if(ctl)ctl.abort();step()}},2000);
  fetch(url+(url.indexOf("?")>=0?"&":"?")+"_t="+t0+"_"+n,
   {mode:"no-cors",cache:"no-store",signal:ctl?ctl.signal:undefined})
   .then(function(){if(!finished){finished=true;clearTimeout(timer);
     times.push(Date.now()-t0);step()}})
   .catch(function(){if(!finished){finished=true;clearTimeout(timer);step()}})};
 step()}
function pingSummary(times,tries){
 if(!times.length)return "不通（"+tries+" 次全失败，丢包 100%）";
 var avg=Math.round(times.reduce(function(t,v){return t+v},0)/times.length);
 return "通 · 延迟 "+times.join(" / ")+" ms · 平均 "+avg+" ms · 丢包 "
  +Math.round((tries-times.length)/tries*100)+"%"}
/* 客人 / 店面分网段 VLAN + IP冲突检测自动避开 */
function netPlan(){
 if(!S.settings.netPlan)S.settings.netPlan={
  storeVlan:10,storeSubnet:"192.168.1.0/24",storeGateway:"192.168.1.1",
  storeDhcpStart:150,storeDhcpEnd:250,storeSsid:"店面网络",
  guestVlan:20,guestSubnet:"192.168.20.0/24",guestGateway:"192.168.20.1",
  guestDhcpStart:100,guestDhcpEnd:250,guestSsid:"客人WiFi",guestIsolation:true,
  camVlan:30,camSubnet:"192.168.30.0/24",camGateway:"192.168.30.1",
  camDhcpStart:100,camDhcpEnd:250};
 var p=S.settings.netPlan;
 if(p.camVlan===undefined){p.camVlan=30;p.camSubnet="192.168.30.0/24";
  p.camGateway="192.168.30.1";p.camDhcpStart=100;p.camDhcpEnd=250}
 return p}
function segOf(ip){var p=ipParts(ip);
 return p?p[0]+"."+p[1]+"."+p[2]:null}
function subnetSeg(subnet){var p=ipParts(String(subnet||"").split("/")[0]);
 return p?p[0]+"."+p[1]+"."+p[2]:null}
function allDeviceIps(){
 var list=[];
 (S.apDevices||[]).forEach(function(a){if(ipParts(a.ip))
  list.push({name:a.name,type:"无线AP",ip:a.ip,obj:a})});
 (S.cameras||[]).forEach(function(c){if(ipParts(c.ip))
  list.push({name:c.name||c.brand,type:"监控摄像头",ip:c.ip,obj:c})});
 (S.printers||[]).forEach(function(p){if(ipParts(p.ip))
  list.push({name:p.name,type:"打印机",ip:p.ip,obj:p})});
 (S.netDevices||[]).forEach(function(d){if(ipParts(d.ip))
  list.push({name:d.name,type:d.type||"其他设备",ip:d.ip,obj:d})});
 ensureTerminals().forEach(function(t){if(ipParts(t.ip))
  list.push({name:t.person,type:"点餐终端",ip:t.ip,obj:null})});
 return list}
function ipConflictList(){
 var plan=netPlan(),list=allDeviceIps(),out=[];
 var storeSeg=subnetSeg(plan.storeSubnet),guestSeg=subnetSeg(plan.guestSubnet);
 if(storeSeg&&storeSeg===guestSeg)
  out.push({kind:"subnet",text:"客人网段和店面网段重了（都是 "
   +storeSeg+".0/24），客人能摸到店面设备"});
 if(String(plan.storeVlan)===String(plan.guestVlan))
  out.push({kind:"vlan",text:"客人VLAN和店面VLAN用了同一个ID（"
   +plan.storeVlan+"），分不开"});
 var byIp={};
 list.forEach(function(d){(byIp[d.ip]=byIp[d.ip]||[]).push(d)});
 Object.keys(byIp).forEach(function(ip){
  if(byIp[ip].length>1)out.push({kind:"dup",ip:ip,
   text:"IP冲突 "+ip+"："+byIp[ip].map(function(d){
    return d.name+"（"+d.type+"）"}).join("、")+" 共用一个IP"})});
 list.forEach(function(d){
  var p=ipParts(d.ip);
  if(guestSeg&&segOf(d.ip)===guestSeg)
   out.push({kind:"guest-seg",ip:d.ip,obj:d.obj,
    text:d.name+"（"+d.type+"）在客人网段 "+d.ip+"，店面设备应放店面网段"});
  else if(storeSeg&&segOf(d.ip)===storeSeg&&d.obj
    &&p[3]>=plan.storeDhcpStart&&p[3]<=plan.storeDhcpEnd)
   out.push({kind:"dhcp-pool",ip:d.ip,obj:d.obj,
    text:d.name+"（"+d.type+"）固定IP "+d.ip+" 落在DHCP池（."
     +plan.storeDhcpStart+"-."+plan.storeDhcpEnd+"）里，容易被自动分配撞上"});
  if(d.ip===plan.storeGateway||d.ip===plan.guestGateway)
   out.push({kind:"gateway",ip:d.ip,obj:d.obj,
    text:d.name+"（"+d.type+"）用了网关IP "+d.ip})});
 return out}
function freeStaticIp(used){
 var plan=netPlan(),seg=subnetSeg(plan.storeSubnet)||"192.168.1";
 for(var i=11;i<=99;i++){var ip=seg+"."+i;
  if(!used[ip]&&ip!==plan.storeGateway)return ip}
 for(var j=2;j<=254;j++){var ip2=seg+"."+j;
  if(!used[ip2]&&ip2!==plan.storeGateway
   &&!(j>=plan.storeDhcpStart&&j<=plan.storeDhcpEnd))return ip2}
 return null}
/* ---------- 一键自动划分网段：真向企业路由器下发 ----------
   方案固定：VLAN10 店面 192.168.10.0/24、VLAN20 客人 192.168.20.0/24、
   VLAN30 监控 192.168.30.0/24，各带 DHCP/DNS，客人隔离防火墙禁访店面/监控。
   爱快走其 Web 接口（/Action/login + /Action/call）逐项下发；
   TP-LINK商用各型号/固件接口不统一、华三要 SSH 命令行、其它/家用没有
   多VLAN接口，这三种明确提示不能一键并给手动步骤/脚本。
   只有路由器返回可读的成功结果、且查询验证到三个 VLAN 才算成功；
   跨域读不到返回、https 拦截局域网 http、连不上、账号密码错，都按失败
   显示真实原因，绝不假报成功。路由器密码只放内存，不存进数据。 */
var SEG_SCHEME=[
 {key:"store",name:"店面",vlan:10,seg:"192.168.10",gateway:"192.168.10.1",
  dhcpStart:150,dhcpEnd:250,note:"收银机、打印机、服务员手机、AP管理"},
 {key:"guest",name:"客人",vlan:20,seg:"192.168.20",gateway:"192.168.20.1",
  dhcpStart:100,dhcpEnd:250,note:"客人手机扫码上网，和店面/监控隔离"},
 {key:"cam",name:"监控",vlan:30,seg:"192.168.30",gateway:"192.168.30.1",
  dhcpStart:100,dhcpEnd:250,note:"摄像头、硬盘录像机"}];
function routerCfg(){
 if(!S.settings.routerCfg)S.settings.routerCfg=
  {brand:"爱快",proto:"http",ip:"192.168.1.1",port:80,user:"admin",lan:"lan1"};
 return S.settings.routerCfg}
function segDns(){
 var d=curDns();
 return{primary:d.primary||"223.5.5.5",secondary:d.secondary||"223.6.6.6"}}
function md5hex(str){
 function rl(v,s){return (v<<s)|(v>>>(32-s))}
 var SH=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
  5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
  4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
  6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
 var K=[],i;
 for(i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296);
 var utf=unescape(encodeURIComponent(String(str))),bytes=[];
 for(i=0;i<utf.length;i++)bytes.push(utf.charCodeAt(i)&255);
 var bitLen=bytes.length*8;
 bytes.push(128);
 while(bytes.length%64!==56)bytes.push(0);
 for(i=0;i<4;i++)bytes.push((bitLen>>>(8*i))&255);
 for(i=0;i<4;i++)bytes.push(0);
 var a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
 for(var off=0;off<bytes.length;off+=64){
  var M=[];
  for(i=0;i<16;i++)M[i]=(bytes[off+i*4]|(bytes[off+i*4+1]<<8)
   |(bytes[off+i*4+2]<<16)|(bytes[off+i*4+3]<<24))>>>0;
  var A=a0,B=b0,C=c0,D=d0;
  for(i=0;i<64;i++){
   var F,g;
   if(i<16){F=(B&C)|(~B&D);g=i}
   else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}
   else if(i<48){F=B^C^D;g=(3*i+5)%16}
   else{F=C^(B|~D);g=(7*i)%16}
   F=(F+A+K[i]+M[g])>>>0;
   A=D;D=C;C=B;B=(B+rl(F,SH[i]))>>>0}
  a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0}
 function hexLE(v){var s="";
  for(var j=0;j<4;j++){var b=(v>>>(8*j))&255;
   s+=(b<16?"0":"")+b.toString(16)}return s}
 return hexLE(a0)+hexLE(b0)+hexLE(c0)+hexLE(d0)}
function segManualSteps(brand){
 var dns=segDns();
 var lines=SEG_SCHEME.map(function(s){
  return s.name+"：VLAN "+s.vlan+"，网段 "+s.seg+".0/24，网关 "+s.gateway
   +"，DHCP池 "+s.seg+"."+s.dhcpStart+"-"+s.seg+"."+s.dhcpEnd
   +"，DNS "+dns.primary+" / "+dns.secondary});
 if(brand==="爱快")return "爱快手动步骤：\n"
  +"1. 登录爱快后台 → 网络设置 → VLAN设置 → 添加，依次建三个VLAN（接口选接交换机/AP的lan口）：\n"
  +lines.map(function(l){return "   "+l}).join("\n")+"\n"
  +"2. 网络设置 → DHCP服务端 → 添加，三个网段各建一个地址池，网关/DNS照上面填。\n"
  +"3. 安全设置/行为管控 → ACL规则：源 192.168.20.0/24 禁止访问 192.168.10.0/24 和 192.168.30.0/24。\n"
  +"4. AP控制器里店面SSID绑VLAN10、客人SSID绑VLAN20开访客隔离；交换口Trunk放行10/20/30。\n"
  +"5. 验收：客人WiFi连上后 连通测试 不通收银机IP，就是隔离成功。";
 if(brand==="TP-LINK商用")return "TP-LINK商用手动步骤（各型号菜单名略有不同）：\n"
  +"1. 登录路由器后台 → 网络/接口设置 → VLAN（802.1Q）→ 新建三个VLAN并给每个VLAN设接口IP（网关）：\n"
  +lines.map(function(l){return "   "+l}).join("\n")+"\n"
  +"2. DHCP服务 → 地址池，三个网段各建一个池，网关/DNS照上面填。\n"
  +"3. 防火墙/访问控制：源 192.168.20.0/24 禁止访问 192.168.10.0/24 和 192.168.30.0/24。\n"
  +"4. AP的店面SSID绑VLAN10、客人SSID绑VLAN20并开访客隔离；交换机口设Trunk放行10/20/30。\n"
  +"5. 保存配置后验收：客人WiFi 连通测试 不通收银机IP，就是隔离成功。";
 if(brand==="华三H3C")return "华三手动步骤：点「复制下发脚本」，用 Console 线或 SSH 登录华三交换机/路由器，"
  +"进 system-view 后整段粘贴执行，最后 save 保存。\n"
  +"执行完在AP上把店面SSID绑VLAN10、客人SSID绑VLAN20并开访客隔离；"
  +"交换机接AP的口设Trunk放行10/20/30，接摄像头/录像机的口设Access VLAN30。\n"
  +"验收：客人WiFi 连通测试 不通收银机IP，就是隔离成功。不同型号命令细节可能不同，报错的那行按型号手册调整。";
 return "其它/家用路由器手动说明：\n"
  +"家用路由器一般不支持多VLAN、多DHCP池和网段间防火墙，做不了真正的三网段划分，"
  +"最多开「访客WiFi」把客人手机和家里设备隔开，监控和店面还是混在一起。\n"
  +"要一键划分，换爱快、TP-LINK商用或华三企业路由器（AP也要支持多SSID绑VLAN），再回来点一键。\n"
  +"目标方案：\n"+lines.map(function(l){return "   "+l}).join("\n")}
function segScript(brand){
 var dns=segDns();
 if(brand==="华三H3C"){
  var out=["system-view","dhcp enable"];
  SEG_SCHEME.forEach(function(s){
   out.push("vlan "+s.vlan," name "+s.key,
    "interface Vlan-interface"+s.vlan,
    " ip address "+s.gateway+" 255.255.255.0",
    " dhcp select server",
    "dhcp server ip-pool "+s.key,
    " network "+s.seg+".0 mask 255.255.255.0",
    " gateway-list "+s.gateway,
    " dns-list "+dns.primary+" "+dns.secondary,
    " address range "+s.seg+"."+s.dhcpStart+" "+s.seg+"."+s.dhcpEnd)});
  out.push("acl advanced 3020",
   " rule 5 deny ip source 192.168.20.0 0.0.0.255 destination 192.168.10.0 0.0.0.255",
   " rule 10 deny ip source 192.168.20.0 0.0.0.255 destination 192.168.30.0 0.0.0.255",
   " rule 100 permit ip",
   "interface Vlan-interface20",
   " packet-filter 3020 inbound",
   "quit","save");
  return out.join("\n")}
 return segManualSteps(brand)}
function segProbe(url){
 return new Promise(function(resolve){
  var ctl=window.AbortController?new AbortController():null;
  var timer=setTimeout(function(){if(ctl)ctl.abort()},5000);
  fetch(url,{mode:"no-cors",cache:"no-store",
   signal:ctl?ctl.signal:undefined})
   .then(function(){clearTimeout(timer);resolve(true)})
   .catch(function(){clearTimeout(timer);resolve(false)})})}
function segFetch(url,body){
 return new Promise(function(resolve){
  var ctl=window.AbortController?new AbortController():null;
  var timer=setTimeout(function(){if(ctl)ctl.abort()},8000);
  fetch(url,{method:"POST",cache:"no-store",credentials:"include",
   headers:{"Content-Type":"text/plain;charset=UTF-8"},body:body,
   signal:ctl?ctl.signal:undefined})
   .then(function(r){clearTimeout(timer);
    r.text().then(function(t){
     resolve({readable:true,status:r.status,text:t})},
     function(){resolve({readable:true,status:r.status,text:""})})})
   .catch(function(e){clearTimeout(timer);
    resolve({readable:false,
     error:(e&&e.name==="AbortError")?"timeout":"blocked"})})})}
function segJsonOk(res){
 if(!res.readable)return null;
 try{var j=JSON.parse(res.text);
  if(j&&(j.Result===10000||j.result===10000||j.success===true))return j;
  return{err:(j&&(j.ErrMsg||j.errmsg||j.msg))||("返回码 "
   +((j&&(j.Result!==undefined?j.Result:j.result))!==undefined
     ?(j.Result!==undefined?j.Result:j.result):res.status))}}
 catch(e){return{err:"路由器返回的不是接口数据（HTTP "+res.status
  +"），可能账号密码不对或固件接口不同"}}}
function segRun(cfg){
 var labels=["校验品牌 / IP / 账号",
  "连接路由器管理口 "+cfg.proto+"://"+cfg.ip+":"+cfg.port,
  "登录路由器（"+cfg.brand+"接口）",
  "下发 VLAN10 店面 192.168.10.0/24 + DHCP + DNS",
  "下发 VLAN20 客人 192.168.20.0/24 + DHCP + DNS",
  "下发 VLAN30 监控 192.168.30.0/24 + DHCP + DNS",
  "下发客人隔离防火墙（客人禁访店面 / 监控）",
  "保存配置并查询验证三个 VLAN"];
 window._segJob={running:true,brand:cfg.brand,result:"",reason:"",
  steps:labels.map(function(l){return{label:l,status:"wait",detail:""}})};
 render();
 var card=document.getElementById("segCard");
 if(card)card.scrollIntoView({block:"start"});
 function setStep(i,status,detail){
  var j=window._segJob;if(!j)return;
  j.steps[i].status=status;
  if(detail!==undefined)j.steps[i].detail=detail;render()}
 function fail(i,reason){
  setStep(i,"fail",reason);
  var j=window._segJob;j.running=false;j.result="fail";j.reason=reason;
  log("一键划分网段失败",cfg.brand+" "+cfg.ip+"："+reason);
  save();render();toast("一键划分没成功，原因看进度里标红那步")}
 var base=cfg.proto+"://"+cfg.ip+":"+cfg.port;
 var dns={primary:cfg.dns1||"223.5.5.5",secondary:cfg.dns2||"223.6.6.6"};
 setStep(0,"run","");
 if(cfg.brand==="其它"){
  fail(0,"其它/家用路由器不能一键：没有多VLAN、多DHCP池、网段隔离防火墙接口，"
   +"系统发不了。按下面手动说明开访客WiFi，或换爱快/TP-LINK商用/华三企业路由再一键。");
  return}
 setStep(0,"ok",cfg.brand+" · "+cfg.ip+":"+cfg.port+" · 账号 "+cfg.user);
 setStep(1,"run","正在连路由器…");
 if(lanBlocked(base+"/")){
  fail(1,"当前是 https 页面，浏览器拦截向局域网 http 路由器发请求（混合内容），"
   +"下发不了。用本地版（http 或 file 打开本系统）再点一键；路由器若开了 https 管理，"
   +"可把协议改 https、端口改 443 再试（自签证书仍可能被浏览器拦）。或按下面手动步骤。");
  return}
 segProbe(base+"/").then(function(reachable){
  if(!reachable){
   fail(1,"连不上路由器 "+cfg.ip+":"+cfg.port
    +"：检查路由器开机、IP/端口填对、这台电脑和路由器在同一局域网，"
    +"先在浏览器打开 "+base+" 能进后台再点一键。");
   return}
  setStep(1,"ok","路由器管理口有响应");
  setStep(2,"run","正在登录…");
  if(cfg.brand==="华三H3C"){
   fail(2,"华三不能一键：没有统一的 Web 下发接口，配置要走 SSH/Console 命令行，"
    +"浏览器发不了 SSH。点下面「复制下发脚本」，粘贴到华三终端执行即完成划分，"
    +"步骤在手动说明里。");
   return}
  if(cfg.brand==="TP-LINK商用"){
   segFetch(base+"/cgi-bin/luci/;stok=/login?form=login",
    "username="+encodeURIComponent(cfg.user)
    +"&password="+encodeURIComponent(cfg.pass)).then(function(res){
    if(!res.readable){
     fail(2,res.error==="timeout"
      ?"登录请求超时，路由器没返回。检查账号密码和端口，或按下面手动步骤。"
      :"浏览器读不到路由器返回（跨域拦截）：TP商用各型号/固件接口不统一，"
       +"无法确认登录和下发结果，按失败处理，不假报成功。按下面手动步骤，"
       +"或换爱快用本地版一键。");
     return}
    if(res.text.indexOf("stok")<0){
     fail(2,"没拿到 TP 路由器登录令牌（HTTP "+res.status
      +"）：账号密码不对，或这个型号/固件的接口和常见商用版不同，不能一键。"
      +"按下面手动步骤。");
     return}
    setStep(2,"ok","已登录拿到令牌");
    setStep(3,"run","");
    fail(3,"TP商用各型号下发 VLAN/DHCP 的接口不统一，这个型号无法确认下发结果，"
     +"为不假报成功，停在这里。按下面手动步骤在后台建三个VLAN，参数都列好了。")});
   return}
  /* 爱快：/Action/login 登录，/Action/call 逐项下发 */
  segFetch(base+"/Action/login",JSON.stringify({
   username:cfg.user,passwd:md5hex(cfg.pass+"salt_11"),
   pass:btoa(cfg.pass),remember_password:""})).then(function(res){
   var j=segJsonOk(res);
   if(!res.readable){
    fail(2,res.error==="timeout"
     ?"登录请求超时，路由器没返回。检查账号密码、端口，或按下面手动步骤。"
     :"浏览器读不到路由器返回（跨域拦截）：请求可能已到路由器，但无法确认登录结果，"
      +"按失败处理，不假报成功。用本地版（http/file 打开本系统）再点一键，"
      +"或按下面手动步骤。");
    return}
   if(!j||j.err){fail(2,"登录失败："+(j?j.err:"无返回")
    +"。检查账号密码（要管理员账号），或按下面手动步骤。");return}
   setStep(2,"ok","爱快登录成功");
   function call(func,action,param){
    return segFetch(base+"/Action/call",JSON.stringify(
     {func_name:func,action:action,param:param}))}
   function segStep(idx){
    if(idx>=SEG_SCHEME.length){firewall();return}
    var s=SEG_SCHEME[idx],step=3+idx;
    setStep(step,"run","正在下发 VLAN"+s.vlan+"…");
    call("vlan","add",{vlan_id:String(s.vlan),vlan_name:s.key,
     interface:cfg.lan||"lan1",ip_addr:s.gateway,
     netmask:"255.255.255.0",comment:"点食成金一键划分"})
    .then(function(r1){
     var j1=segJsonOk(r1);
     if(!r1.readable||!j1||j1.err){
      fail(step,"VLAN"+s.vlan+" 下发没确认成功："
       +(!r1.readable?"读不到路由器返回（跨域/超时），去爱快后台 VLAN设置 核对有没有建上，别重复点"
        :j1.err+"（可能VLAN"+s.vlan+"已存在，或绑定接口 "+(cfg.lan||"lan1")
         +" 不对，去后台核对）"));
      return}
     call("dhcp_server","add",{pool_name:s.key+"_pool",
      interface:"vlan"+s.vlan,start_addr:s.seg+"."+s.dhcpStart,
      end_addr:s.seg+"."+s.dhcpEnd,gateway:s.gateway,
      dns1:dns.primary,dns2:dns.secondary,netmask:"255.255.255.0"})
     .then(function(r2){
      var j2=segJsonOk(r2);
      if(!r2.readable||!j2||j2.err){
       fail(step,"VLAN"+s.vlan+" 已建，但 DHCP池下发没确认成功："
        +(!r2.readable?"读不到路由器返回，去后台 DHCP服务端 核对"
         :j2.err+"（去后台 DHCP服务端 手动建 "+s.seg+"."+s.dhcpStart
          +"-"+s.seg+"."+s.dhcpEnd+" 池）"));
       return}
      setStep(step,"ok","VLAN"+s.vlan+" "+s.seg+".0/24 · DHCP "
       +s.seg+"."+s.dhcpStart+"-"+s.seg+"."+s.dhcpEnd
       +" · DNS "+dns.primary+" / "+dns.secondary);
      segStep(idx+1)})})}
   function firewall(){
    setStep(6,"run","正在下发隔离规则…");
    var rules=[["192.168.10.0/24","店面"],["192.168.30.0/24","监控"]];
    function one(i){
     if(i>=rules.length){verify();return}
     call("acl","add",{acl_name:"guest_deny_"+(i===0?"store":"cam"),
      action:"deny",src_addr:"192.168.20.0/24",dst_addr:rules[i][0],
      protocol:"all",comment:"客人隔离：禁访"+rules[i][1]})
     .then(function(r){
      var j=segJsonOk(r);
      if(!r.readable||!j||j.err){
       fail(6,"客人禁访"+rules[i][1]+"规则没确认成功："
        +(!r.readable?"读不到路由器返回，去后台 ACL 核对"
         :j.err+"（去后台安全设置/ACL手动加：源192.168.20.0/24 禁止访问 "
          +rules[i][0]+"）"));
       return}
      one(i+1)})}
    one(0)}
   function verify(){
    setStep(6,"ok","客人 192.168.20.0/24 禁访店面和监控");
    setStep(7,"run","正在查询验证…");
    call("vlan","show",{TYPE:"data,total"}).then(function(r){
     if(!r.readable){
      fail(7,"下发都返回成功，但验证查询读不到返回，无法确认，"
       +"按未确认处理。去爱快后台 VLAN设置 核对 10/20/30 三个VLAN都在，"
       +"在就是成功了。");
      return}
     var foundIds={},parsed=null;
     try{parsed=JSON.parse(r.text)}catch(e){}
     (function walk(node){
      if(!node||typeof node!=="object")return;
      if(Array.isArray(node)){node.forEach(walk);return}
      var vid=node.vlan_id!==undefined?node.vlan_id
       :(node.vlanId!==undefined?node.vlanId:node.vid);
      if(vid!==undefined&&vid!==null&&vid!=="")
       foundIds[String(vid)]=node;
      Object.keys(node).forEach(function(k){walk(node[k])})})(parsed);
     var missing=SEG_SCHEME.filter(function(s){
      var node=foundIds[String(s.vlan)];
      if(!node)return true;
      var ip=node.ip_addr||node.ip||node.gateway||"";
      return ip&&String(ip)!==s.gateway});
     if(!parsed||missing.length){
      fail(7,(!parsed?"验证返回解析不了，无法确认三个VLAN建好"
        :"验证没查到 VLAN "
         +missing.map(function(s){return s.vlan}).join("、")
         +"（或网关对不上）")
       +"，不能算成功，去爱快后台 VLAN设置 核对后手动补。");
      return}
     setStep(7,"ok","已查到 VLAN10 / 20 / 30，配置生效");
     var plan=netPlan();
     plan.storeVlan=10;plan.storeSubnet="192.168.10.0/24";
     plan.storeGateway="192.168.10.1";
     plan.storeDhcpStart=150;plan.storeDhcpEnd=250;
     plan.guestVlan=20;plan.guestSubnet="192.168.20.0/24";
     plan.guestGateway="192.168.20.1";
     plan.guestDhcpStart=100;plan.guestDhcpEnd=250;
     plan.guestIsolation=true;
     plan.camVlan=30;plan.camSubnet="192.168.30.0/24";
     plan.camGateway="192.168.30.1";
     plan.camDhcpStart=100;plan.camDhcpEnd=250;
     if(!Array.isArray(S.settings.netWizardDone))
      S.settings.netWizardDone=[];
     S.settings.netWizardDone[0]=true;
     var job=window._segJob;
     job.running=false;job.result="ok";
     job.reason="三个网段已下发并验证。AP上把店面SSID绑VLAN10、客人SSID绑VLAN20，"
      +"收银机/打印机/摄像头改到新网段或改自动获取IP。";
     log("一键划分网段成功",cfg.brand+" "+cfg.ip
      +" VLAN10店面192.168.10 VLAN20客人192.168.20 VLAN30监控192.168.30");
     save();render();
     toast("一键划分成功：店面10段、客人20段、监控30段")})}
   segStep(0)})})}
function segBrandChange(brand){
 routerCfg().brand=brand;save();render();
 var card=document.getElementById("segCard");
 if(card)card.scrollIntoView({block:"start"})}
function segCardHtml(){
 var cfg=routerCfg(),dns=segDns(),job=window._segJob||null;
 var brandOpts=["爱快","TP-LINK商用","华三H3C","其它"].map(function(b){
  return "<option "+(cfg.brand===b?"selected":"")+">"+b+"</option>"}).join("");
 var h='<div class="card" id="segCard" style="margin-top:18px;'
  +'border:1px solid rgba(201,168,106,.65)">'
  +'<h3>一键自动划分网段（店面 / 客人 / 监控）</h3>'
  +'<p class="muted" style="margin-top:0">填品牌/IP/账号密码，'
  +'一键下发三个网段。'
  +'失败明说原因，'
  +'并给手动步骤。密码不保存。</p>'
  +'<div class="rep-wrap"><table class="rep-table"><tr><th>区域</th><th>VLAN</th>'
  +'<th>网段</th><th>网关</th><th>DHCP池</th><th>放什么</th></tr>'
  +SEG_SCHEME.map(function(s){
    return "<tr><td><b>"+s.name+"</b></td><td>"+s.vlan+"</td><td>"
     +s.seg+".0/24</td><td>"+s.gateway+"</td><td>."+s.dhcpStart
     +"-."+s.dhcpEnd+"</td><td>"+s.note+"</td></tr>"}).join("")
  +'</table></div>'
  +'<p class="muted">客人段禁访店面/监控。店面SSID绑VLAN10、'
  +'客人SSID绑VLAN20开访客隔离；交换口Trunk放行10/20/30。</p>'
  +'<div class="cols">'
  +'<label class="f"><span>路由器品牌</span>'
  +'<select id="seg-brand" onchange="segBrandChange(this.value)">'
  +brandOpts+'</select></label>'
  +'<label class="f"><span>管理协议</span><select id="seg-proto">'
  +["http","https"].map(function(p){
    return "<option "+(cfg.proto===p?"selected":"")+">"+p+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>路由器 IP</span><input id="seg-ip" value="'
  +esc(cfg.ip)+'" placeholder="192.168.1.1"></label>'
  +'<label class="f"><span>管理端口</span><input id="seg-port" type="number" value="'
  +esc(cfg.port)+'"></label>'
  +'<label class="f"><span>管理员账号</span><input id="seg-user" value="'
  +esc(cfg.user)+'" placeholder="admin" autocomplete="off"></label>'
  +'<label class="f"><span>管理员密码（不保存）</span>'
  +'<input id="seg-pass" type="password" value="" placeholder="路由器管理员密码" '
  +'autocomplete="off"></label>'
  +'<label class="f"><span>绑定接口（爱快，如 lan1）</span>'
  +'<input id="seg-lan" value="'+esc(cfg.lan||"lan1")+'" placeholder="lan1"></label>'
  +'<label class="f"><span>主 DNS</span><input id="seg-dns1" value="'
  +esc(dns.primary)+'" placeholder="223.5.5.5"></label>'
  +'<label class="f"><span>备 DNS</span><input id="seg-dns2" value="'
  +esc(dns.secondary)+'" placeholder="223.6.6.6"></label></div>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="seg-run"'
  +(job&&job.running?" disabled":"")+">"
  +(job&&job.running?"正在下发…":"一键自动划分")+'</button>'
  +'<a class="btn big" href="'+esc(cfg.proto+"://"+cfg.ip+":"+cfg.port)
  +'" target="_blank" rel="noopener">打开路由器后台</a>'
  +'<button class="btn big" data-act="seg-copy-script">复制下发脚本 / 手动步骤</button>'
  +'</div>';
 if(job){
  var icon={wait:"⚪",run:"⏳",ok:"✅",fail:"❌"};
  h+='<h3 style="margin-top:18px">下发进度</h3>'
   +job.steps.map(function(s){
     return '<div class="row" style="padding:8px 0;'
      +'border-bottom:1px solid var(--line);align-items:flex-start">'
      +'<span class="emo">'+icon[s.status]+'</span>'
      +'<span class="grow"><b>'+esc(s.label)+'</b>'
      +(s.detail?'<br><span class="muted">'+esc(s.detail)+'</span>':"")
      +'</span></div>'}).join("");
  if(job.result==="ok")
   h+='<p style="margin-top:12px">🟢 <b>划分成功。</b>'+esc(job.reason)+'</p>';
  else if(job.result==="fail")
   h+='<p style="margin-top:12px">🔴 <b>这次没划分成功。</b>'
    +'原因在上面标 ❌ 那步，下面是手动步骤，照着在路由器后台填一样能划分。</p>'}
 h+='<details style="margin-top:14px"'
  +(job&&job.result==="fail"?" open":"")+'>'
  +'<summary style="cursor:pointer"><b>手动步骤 / 下发脚本（'
  +esc(cfg.brand)+'）</b></summary>'
  +'<label class="f" style="margin-top:10px"><span>照这个填，或复制脚本粘贴执行</span>'
  +'<textarea id="seg-script" rows="12" readonly>'
  +esc(segScript(cfg.brand))+'</textarea></label></details>'
  +'</div>';
 return h}
/* 监控模块：多画面 / 实时 / 回放 / 抓拍 / 录像 / 对讲 / 报警 */

/* ---------- 硬盘录像机对接（网络监控内，员工不显示） ---------- */
function ensureDvrs(){
 if(!Array.isArray(S.dvrs))S.dvrs=[];
 return S.dvrs}
function dvrRtspTpl(d){
 if(d.rtspTpl)return d.rtspTpl;
 if(d.brand==="海康威视")
  return "rtsp://{user}:{pass}@{ip}:{port}/Streaming/Channels/{ch}01";
 if(d.brand==="大华")
  return "rtsp://{user}:{pass}@{ip}:{port}/cam/realmonitor?channel={ch}&subtype=0";
 return "rtsp://{user}:{pass}@{ip}:{port}/ch{ch}"}
function dvrRtsp(d,ch,mask){
 return dvrRtspTpl(d)
  .replace("{user}",encodeURIComponent(d.user||"admin"))
  .replace("{pass}",mask?"••••••":encodeURIComponent(d.pass||""))
  .replace("{ip}",d.ip||"")
  .replace("{port}",d.port||554)
  .replace(/\{ch\}/g,ch)}
function dvrStatus(d){
 if(!d.ip)return ["未连接","还没填录像机 IP"];
 if(!d.user)return ["未连接","还没填账号"];
 if(d.hlsTpl)return ["可播放","已填 HLS 转码地址，宫格里直接播"];
 return ["未连接","浏览器不能直连 RTSP，需用录像机网页版看，或填 HLS 转码地址"]}
function dvrHtml(){
 var role=(typeof currentRoleName==="function")?currentRoleName():"";
 if(role==="服务员"||role==="收银"||role==="收银员")return "";
 ensureDvrs();
 var cur=S.dvrs.filter(function(d){
  return d.id===window._dvrId})[0]||S.dvrs[0]||null;
 if(cur)window._dvrId=cur.id;
 var grid=window._dvrGrid||4;
 var big=window._dvrBig||0;
 var h='<div class="card" id="dvrCard" style="border:1px solid rgba(201,168,106,.65)">'
  +'<h3>硬盘录像机（海康 / 大华 / 其它）</h3>'
  +'<p class="muted" style="margin-top:0">填录像机 IP、端口、账号密码和通道数保存，'
  +'RTSP 地址自动生成可改。浏览器不能直连 RTSP 播放，实时画面走 HLS 转码地址，'
  +'回放点「回放」在系统内打开录像机网页版登录看。</p>'
  +'<div class="cols">'
  +'<label class="f"><span>录像机名称</span><input id="dvr-name" value="'
  +esc(cur?cur.name:"")+'" placeholder="如 门店录像机"></label>'
  +'<label class="f"><span>品牌</span><select id="dvr-brand">'
  +["海康威视","大华","其它"].map(function(b){
    return "<option "+(cur&&cur.brand===b?"selected":"")+">"+b+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>IP 地址</span><input id="dvr-ip" value="'
  +esc(cur?cur.ip:"")+'" placeholder="192.168.1.64"></label>'
  +'<label class="f"><span>RTSP 端口</span><input id="dvr-port" type="number" value="'
  +(cur?cur.port||554:554)+'"></label>'
  +'<label class="f"><span>网页端口</span><input id="dvr-http" type="number" value="'
  +(cur?cur.httpPort||80:80)+'"></label>'
  +'<label class="f"><span>账号</span><input id="dvr-user" value="'
  +esc(cur?cur.user:"")+'" placeholder="admin"></label>'
  +'<label class="f"><span>密码</span><input id="dvr-pass" type="password" value="" placeholder="'
  +(cur&&cur.pass?"已保存，留空不改":"录像机密码")+'"></label>'
  +'<label class="f"><span>通道数</span><input id="dvr-channels" type="number" min="1" max="256" value="'
  +(cur?cur.channels||8:8)+'"></label></div>'
  +'<label class="f"><span>RTSP 地址模板（{user} {pass} {ip} {port} {ch} 自动替换）</span>'
  +'<input id="dvr-rtsp" value="'+esc(cur?dvrRtspTpl(cur):"")
  +'" placeholder="留空按品牌自动生成"></label>'
  +'<label class="f"><span>HLS 转码地址模板（可空，{ch} 为通道号，填了宫格直接播）</span>'
  +'<input id="dvr-hls" value="'+esc(cur?cur.hlsTpl||"":"")
  +'" placeholder="http://192.168.1.10:8080/live/ch{ch}.m3u8"></label>'
  +'<div class="row"><button class="btn pri big" data-act="dvr-save">保存录像机</button>'
  +'<button class="btn big" data-act="dvr-add">新增录像机</button>'
  +(cur?'<button class="btn" data-act="dvr-test">测试连接</button>'
   +'<button class="btn pri big" data-act="dvr-playback">回放（录像机网页版）</button>'
   +'<button class="btn danger" data-act="dvr-del" data-id="'+cur.id+'">删除</button>':"")
  +"</div>"
  +(S.dvrs.length?'<div class="row" style="margin-top:12px">'
   +S.dvrs.map(function(d){
     var st=dvrStatus(d);
     return '<button class="btn'+(cur&&d.id===cur.id?" pri":"")
      +'" data-act="dvr-pick" data-id="'+d.id+'">'
      +esc(d.name||d.brand)+" · "+esc(d.ip||"未填IP")+" · "
      +(d.channels||0)+" 路 · "+st[0]+"</button>"}).join("")+"</div>":"")
  +"</div>";
 if(!cur)return h;
 var st=dvrStatus(cur);
 var total=cur.channels||0;
 var showN=grid==="all"?total:Math.min(total,grid);
 var cols=grid===1||big?1:grid===4?2:grid===9?3:4;
 h+='<div class="card"><div class="row"><h3 style="margin:0" class="grow">实时宫格 · '
  +esc(cur.name||cur.brand)+"（"+total+' 路）</h3>'
  +[1,4,9,16,"all"].map(function(g){
    return '<button class="btn'+(String(grid)===String(g)?" pri":"")
     +'" data-act="dvr-grid" data-v="'+g+'">'
     +(g==="all"?"全部":g+" 宫格")+"</button>"}).join("")
  +'</div><p class="muted">连接状态：<b>'+st[0]+"</b> · "+esc(st[1])
  +(window._dvrTest?" · "+esc(window._dvrTest):"")+"</p>";
 function tile(ch,large){
  var hls=cur.hlsTpl?cur.hlsTpl.replace(/\{ch\}/g,ch):"";
  return '<button class="dvr-tile" data-act="dvr-big" data-v="'+ch
   +'" style="text-align:left;padding:0;overflow:hidden;border-radius:12px;'
   +'border:1px solid var(--line);background:#141519;color:#e8cf9e;cursor:pointer">'
   +(hls?'<video controls autoplay muted playsinline src="'+esc(hls)
      +'" style="width:100%;aspect-ratio:16/9;background:#000;display:block"></video>'
     :'<div style="aspect-ratio:16/9;display:grid;place-items:center;'
      +'text-align:center;padding:14px"><div><b style="font-size:'
      +(large?22:16)+'px">通道 '+ch+'</b><div style="color:rgba(245,241,230,.65);'
      +'font-size:12.5px;margin-top:6px">'+st[0]+" · "+esc(st[1])
      +"<br>"+esc(dvrRtsp(cur,ch,true))+"</div></div></div>")
   +'<div style="padding:8px 10px;font-size:13px">通道 '+ch
   +(large?"（点任意处返回宫格）":" · 点放大")+"</div></button>"}
 if(big&&big<=total){
  h+='<div style="display:grid;grid-template-columns:1fr;gap:12px">'
   +tile(big,true)+"</div>"}
 else{
  var tiles="";
  for(var ch=1;ch<=showN;ch++)tiles+=tile(ch,false);
  h+='<div style="display:grid;grid-template-columns:repeat('+cols
   +',1fr);gap:12px">'+tiles+"</div>"
   +(total>showN?'<p class="muted">共 '+total+" 路，当前显示前 "
     +showN+" 路，点「全部」看全部。</p>":"")}
 h+='<h3 style="margin-top:18px">各通道 RTSP 地址</h3>'
  +'<div class="rep-wrap"><table class="rep-table"><tr><th>通道</th>'
  +'<th>RTSP 地址（密码已隐藏）</th><th>状态</th></tr>';
 for(var c2=1;c2<=total;c2++){
  h+="<tr><td>通道 "+c2+"</td><td>"+esc(dvrRtsp(cur,c2,true))
   +"</td><td>"+st[0]+"</td></tr>"}
 h+="</table></div></div>";
 return h}
function dvrPlaybackModal(d){
 var url="http://"+(d.ip||"")+":"+(d.httpPort||80)+"/";
 showModal("<h2>录像回放 · "+esc(d.name||d.brand)+"</h2>"
  +'<p class="muted">录像机网页版：'+esc(url)
  +'，在下面登录录像机账号后选通道和时间回放。'
  +'如果下面空白，是录像机不允许内嵌打开，点「在浏览器打开」。</p>'
  +'<iframe src="'+esc(url)+'" style="width:100%;height:62vh;border:1px solid var(--line);border-radius:12px;background:#fff" title="录像机网页版"></iframe>'
  +'<div class="foot"><a class="btn big" href="'+esc(url)
  +'" target="_blank" rel="noopener">在浏览器打开</a>'
  +'<button class="btn pri big" data-act="close">关闭</button></div>',true)}

function revealCardById(id){var t=document.getElementById(id);if(!t)return false;
 if(t._foldCat){if(!window._foldCatSel)window._foldCatSel={};
  window._foldCatSel[view]=t._foldCat}
 if(t._foldKey){if(!window._foldSelKey)window._foldSelKey={};
  window._foldSelKey[view]=t._foldKey}
 $$(".card.fold-card").forEach(function(c){
  var _ct=(c.querySelector("h3")||{}).textContent||"";
  c.style.display=c===t?"":"none";
  if(c===t)setFold(c,true)});
 Array.prototype.forEach.call(document.querySelectorAll(".fold-rail .fold-cat-btn"),
  function(b){b.classList.toggle("on",
   !!t._foldCat&&b.getAttribute("data-fold-cat")===t._foldCat)});
 Array.prototype.forEach.call(
  document.querySelectorAll(".fold-rail .cat-sub[data-fold-rail]"),
  function(b){b.classList.toggle("on",
   !!t._foldKey&&b.getAttribute("data-fold-rail")===t._foldKey)});
 var v=viewEl();if(v)v.scrollTop=0;
 t.scrollIntoView({block:"start"});return true}
function vMonitor(){
 ensureCameras();
 var h='<div class="sec-title"><b>网络监控</b></div>'
  +'<div class="tile-bar" style="margin-bottom:14px">'
  +[["netWizardCard","设置向导"],["netStatusCard","网络状况·DNS·Ping"],
    ["netDevCard","接入设备"],["segCard","一键划分网段"],
    ["netPlanCard","VLAN·IP冲突"],["apCard","AP速率带机量"],
    ["dvrCard","摄像头/录像机"]]
   .map(function(x){return '<button class="btn big" data-act="wiz-jump" data-v="'
    +x[0]+'">'+x[1]+'</button>'}).join("")
  +'<button class="btn big" data-act="term-monitor">终端监控</button></div>';
 /* 设置向导：全部步骤都在模块里面 */
 var wizSteps=[
  ["一键划分网段","填企业路由器品牌（爱快/TP-LINK商用/华三/其它）、IP、账号密码，点一键自动划分：VLAN10店面192.168.10、VLAN20客人192.168.20、VLAN30监控192.168.30，DHCP、DNS、客人隔离防火墙一起下发；不支持或下发失败会明说原因并给手动步骤。AP的店面/客人SSID还要绑对应VLAN。","segCard","去一键划分网段"],
  ["AP与WiFi","每个AP添加进来，店面SSID绑店面VLAN、客人SSID绑客人VLAN并开访客隔离；填速率、带宽、带机量上限，下面每个AP的网络情况都能看到。","apCard","去添加AP"],
  ["自动设置DNS","点一键自动设置，测速选最快的DNS并保存；复制设置命令到电脑管理员终端执行，或把主/备DNS填到路由器DHCP里。","netStatusCard","去设置DNS"],
  ["接入设备","AP、打印机、点餐终端等设备自动汇总成店面接入设备列表，类型/IP/在线一目了然；其他设备手动添加，点一键检测全部在线。","netDevCard","去看接入设备"],
  ["IP冲突检测","点一键检测IP冲突，重复IP、店面设备跑到客人网段、固定IP落在DHCP池都会列出来；点自动避开，系统换空闲IP避开冲突。","netPlanCard","去检测IP冲突"],
  ["验收测试","一键连通测试网关和百度看延迟丢包，一键测试每个设备IP通不通，刷新AP网络情况看速率带宽延迟丢包带机负载，全绿就是通了。","netStatusCard","去一键连通测试验收"]];
 if(!Array.isArray(S.settings.netWizardDone))S.settings.netWizardDone=[];
 var wizStep=Math.min(window._wizStep||0,wizSteps.length-1);
 if(wizStep<0)wizStep=0;window._wizStep=wizStep;
 var wizDoneCount=wizSteps.filter(function(_,i){
  return S.settings.netWizardDone[i]}).length;
 h+='<div class="card" id="netWizardCard" style="margin-bottom:18px"><h3>网络监控设置向导（已完成 '
  +wizDoneCount+' / '+wizSteps.length+'）</h3>'
  +'<div class="row" style="margin-bottom:12px">'+wizSteps.map(function(s,i){
    return '<button class="btn'+(i===wizStep?" pri":"")
     +'" data-act="wiz-goto" data-v="'+i+'">'
     +(S.settings.netWizardDone[i]?"✓ ":"")+(i+1)+". "+s[0]+'</button>'}).join("")
  +'</div>'
  +'<b style="font-size:17px">第 '+(wizStep+1)+' 步：'+wizSteps[wizStep][0]+'</b>'
  +'<p style="margin:8px 0 14px">'+wizSteps[wizStep][1]+'</p>'
  +'<div class="row">'
  +(wizStep>0?'<button class="btn big" data-act="wiz-prev">上一步</button>':"")
  +'<button class="btn big" data-act="wiz-jump" data-v="'
  +wizSteps[wizStep][2]+'">'+wizSteps[wizStep][3]+'</button>'
  +'<button class="btn'+(S.settings.netWizardDone[wizStep]?"":" pri")
  +' big" data-act="wiz-done">'
  +(S.settings.netWizardDone[wizStep]?"✓ 已完成（点取消）":"这步完成了")+'</button>'
  +(wizStep<wizSteps.length-1
   ?'<button class="btn big" data-act="wiz-next">下一步</button>'
   :'<span class="muted">最后一步，验收全绿就设置完了。</span>')
  +'</div></div>';
 /* 网络状况：DNS 自动设置 / 无线有线 / 延迟 / 一键连通测试 / 一键测IP */
 if(!Array.isArray(S.apDevices))S.apDevices=[];
 var nc=navigator.connection||{};
 var connTypeMap={ethernet:"有线",wifi:"无线",cellular:"移动网络",
  wimax:"无线",bluetooth:"蓝牙"};
 var connType=connTypeMap[nc.type]||S.settings.netType||"未知";
 var netApOn=S.apDevices.filter(function(a){return a.status==="online"});
 var netApLat=netApOn.filter(function(a){
  return a.latency!==null&&a.latency!==undefined&&a.latency!==""});
 var wiredCams=S.cameras.filter(function(c){return c.ip}).length;
 var wiredPrinters=(S.printers||[]).filter(function(p){return p.ip}).length;
 var wiredAll=S.cameras.filter(function(c){return c.ip})
  .concat((S.printers||[]).filter(function(p){return p.ip}));
 var wiredOn=wiredAll.filter(function(d){return d.netStatus==="online"}).length;
 var wiredTested=wiredAll.filter(function(d){
  return d.netStatus==="online"||d.netStatus==="offline"}).length;
 var dns=curDns();
 var netTile=function(k,v,sub){
  return '<div class="ap-metric"><div class="k">'+k+'</div>'
   +'<div class="v">'+v+'</div>'
   +(sub?'<div class="s">'+sub+'</div>':"")+'</div>'};
 h+='<div class="card" id="netStatusCard" style="margin-top:18px"><h3>网络状况（实测）</h3>'
  +'<div class="ap-net">'
  +netTile("本机状态",navigator.onLine?"🟢 已联网":"🔴 离线",
    nc.effectiveType?"网络类型 "+esc(nc.effectiveType)+"（浏览器提供）":"")
  +netTile("连接方式",nc.type?esc(connType):"未提供",
    nc.type?"浏览器检测":"未检测")
  +netTile("下行速度",nc.downlink?nc.downlink+' <small>Mbps</small>':"未提供","浏览器估算")
  +netTile("网络延迟",nc.rtt!=null?nc.rtt+' <small>ms</small>':"未提供","浏览器估算")
  +netTile("无线AP（实测在线）",netApOn.length+" / "+S.apDevices.length+' <small>台</small>',
    S.apDevices.length?"带机数手填合计 "
     +netApOn.reduce(function(t,a){return t+(a.clients||0)},0)+" 台":"还没添加AP")
  +netTile("AP平均延迟（实测）",netApLat.length?Math.round(netApLat.reduce(
     function(t,a){return t+(parseFloat(a.latency)||0)},0)/netApLat.length)
     +' <small>ms</small>':"还没实测","点下面「刷新网络情况」实测")
  +netTile("有线设备（实测在线）",wiredOn+" / "+(wiredCams+wiredPrinters)+' <small>台</small>',
    "摄像头 "+wiredCams+" 路 · 打印机 "+wiredPrinters+" 台"
    +(wiredTested<wiredAll.length?" · 还有 "+(wiredAll.length-wiredTested)+" 台没测":""))
  +netTile("DNS设置值",esc(dns.name.replace("自动获取（DHCP）","自动获取")),
    (dns.primary?esc(dns.primary)
     +(dns.secondary?" / "+esc(dns.secondary):""):"路由器自动分配")
    +" · 系统实际以电脑设置为准")
  +'</div>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="net-real-run"'
  +(typeof netBusy!=="undefined"&&netBusy?" disabled":"")+">"
  +(typeof netBusy!=="undefined"&&netBusy?"正在实测…":"实测外网（延迟/丢包/DNS/公网IP）")
  +'</button>'
  +(typeof netTestedAt!=="undefined"&&netTestedAt
    ?'<span class="muted">上次实测 '+esc(netTestedAt)
     +(netPublicIp?" · 公网IP "+esc(netPublicIp):"")+'</span>':"")
  +'</div>'
  +(typeof netResults!=="undefined"&&netResults
    ?'<div style="margin-top:6px">'+netResultsHtml()+'</div>':"")
  +(location.protocol==="https:"
    ?'<p class="muted">局域网设备IP：https页面未接通</p>':"")
  +'<h3 style="margin-top:22px">自动设置DNS</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>DNS服务</span><select id="dns-preset">'
  +DNS_PRESETS.map(function(p){
    return "<option "+(dns.name===p[0]?"selected":"")+">"+p[0]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>主DNS</span><input id="dns-primary" value="'
  +esc(dns.primary)+'" placeholder="223.5.5.5"></label>'
  +'<label class="f"><span>备DNS</span><input id="dns-secondary" value="'
  +esc(dns.secondary)+'" placeholder="223.6.6.6"></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="dns-auto">一键自动设置（测速选最快）</button>'
  +'<button class="btn big" data-act="dns-save">保存DNS</button>'
  +'<button class="btn big" data-act="dns-copy">复制电脑设置命令</button></div>'
  +(Array.isArray(S.settings.dnsResults)&&S.settings.dnsResults.length
   ?'<div style="margin-top:10px">'+S.settings.dnsResults.map(function(r){
      return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">'
       +'<b>'+esc(r.name)+'</b><span class="muted">'+esc(r.primary)+'</span>'
       +'<span class="grow"></span><span>'
       +(r.ms!=null?r.ms+" ms":"测不通")+'</span></div>'}).join("")+'</div>':"")
  +'<label class="f" style="margin-top:12px"><span>电脑设置命令（管理员终端执行，或把主/备DNS填到路由器）</span>'
  +'<textarea id="dns-cmd" rows="4" readonly>'+esc(dnsCmd())+'</textarea></label>'
  +'<h3 style="margin-top:22px">一键连通测试</h3>'
  +'<div class="row"><input id="ping-host" class="grow" value="'
  +esc(window._pingHost||"192.168.1.1")
  +'" placeholder="IP或网址，如 192.168.1.1 / www.baidu.com" aria-label="ping目标">'
  +'<button class="btn pri big" data-act="ping-run">一键Ping</button></div>'
  +'<div class="row" style="margin-top:10px">'
  +[["网关","192.168.1.1"],["阿里DNS","223.5.5.5"],["腾讯DNS","119.29.29.29"],
    ["百度","www.baidu.com"]].map(function(p){
    return '<button class="btn" data-act="ping-preset" data-v="'+p[1]+'">'
     +p[0]+" "+p[1]+"</button>"}).join("")+'</div>'
  +(window._pingOut?'<div class="tool-code" style="margin-top:12px">'
    +esc(window._pingOut)+'</div>':"")
  +'<h3 style="margin-top:22px">一键测试IP地址</h3>'
  +'<div class="row"><input id="ip-test-host" class="grow" value="'
  +esc(window._ipHost||"")+'" placeholder="要测试的IP，如 192.168.1.64" aria-label="要测试的IP">'
  +'<button class="btn pri big" data-act="ip-test">一键测试IP</button>'
  +'<button class="btn big" data-act="ip-public">查询本机公网IP</button></div>'
  +(window._ipOut?'<div class="tool-code" style="margin-top:12px">'
    +esc(window._ipOut)+'</div>':"")
  +'<p class="muted">实测延迟丢包 · 测不通复制命令在电脑测</p>'
  +'</div>';
 /* 店面接入设备：总数 / 列表 / 类型 / IP / 在线 */
 if(!Array.isArray(S.netDevices))S.netDevices=[];
 var devRows=[];
 S.apDevices.forEach(function(a){devRows.push({name:a.name,type:"无线AP",
  ip:a.ip||"",online:a.status==="online"?true:a.status==="offline"?false:null,
  place:a.place||"",
  extra:"带机 "+(a.clients||0)+(a.maxClients?"/"+a.maxClients:"")+" 台"})});
 S.cameras.forEach(function(c){devRows.push({name:c.name||c.brand,
  type:"监控摄像头",ip:c.ip||"",
  online:c.netStatus==="online"?true:c.netStatus==="offline"?false:null,
  place:c.place||"",extra:c.brand||""})});
 (S.printers||[]).forEach(function(p){devRows.push({name:p.name,type:"打印机",
  ip:p.ip||"",  online:p.netStatus==="online"?true:p.netStatus==="offline"?false:null,
  place:"",extra:(p.kind||"")+(p.port?" · 端口"+p.port:"")})});
 ensureTerminals().forEach(function(t){devRows.push({
  name:t.person+"（"+(t.device||"终端")+"）",type:"点餐终端",
  ip:/^\d+\.\d+\.\d+\.\d+$/.test(t.ip||"")?t.ip:"",
  online:t.status!=="offline",place:t.area||"",
  extra:(t.role||"")+(t.network?" · "+t.network:"")})});
 S.netDevices.forEach(function(d){devRows.push({name:d.name,type:d.type||"其他设备",
  ip:d.ip||"",online:d.status==="online"?true:
   (d.status==="offline"?false:null),place:d.place||"",extra:"",
  manualId:d.id})});
 var devOn=devRows.filter(function(r){return r.online===true}).length;
 var devOff=devRows.filter(function(r){return r.online===false}).length;
 var devTypes=[];
 devRows.forEach(function(r){
  if(devTypes.indexOf(r.type)<0)devTypes.push(r.type)});
 var devFilter=window._netDevFilter||"全部";
 var devShown=devFilter==="全部"?devRows
  :devRows.filter(function(r){return r.type===devFilter});
 h+='<div class="card" id="netDevCard" style="margin-top:18px"><h3>店面接入设备（共 '
  +devRows.length+' 台 · 在线 '+devOn+' · 离线 '+devOff
  +(devRows.length-devOn-devOff>0?" · 未测 "+(devRows.length-devOn-devOff):"")
  +'）</h3>'
  +'<div class="ap-sum">'+devTypes.map(function(t){
    var list=devRows.filter(function(r){return r.type===t});
    return '<span>'+esc(t)+' <b>'+list.filter(function(r){
      return r.online===true}).length+' / '+list.length+' 在线</b></span>'}).join("")
  +'</div>'
  +'<div class="row">'+["全部"].concat(devTypes).map(function(t){
    return '<button class="btn'+(devFilter===t?" pri":"")
     +'" data-act="netdev-filter" data-v="'+esc(t)+'">'+esc(t)+'</button>'}).join("")
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="netdev-check-all">一键检测全部在线</button></div>'
  +(devShown.length?devShown.map(function(r){
     return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
      +'<span class="emo">'+(r.online===true?"🟢":r.online===false?"🔴":"⚪")+'</span>'
      +'<b>'+esc(r.name)+'</b>'
      +'<span class="badge b-free">'+esc(r.type)+'</span>'
      +'<span>'+(r.ip?esc(r.ip):'<span class="muted">无IP</span>')+'</span>'
      +(r.place?'<span class="muted">'+esc(r.place)+'</span>':"")
      +(r.extra?'<span class="muted">'+esc(r.extra)+'</span>':"")
      +'<span class="grow"></span>'
      +'<span class="badge '+(r.online===true?"b-free":"b-off")+'">'
      +(r.online===true?"在线":r.online===false?"离线":"未测")+'</span>'
      +(r.ip?'<button class="mini" data-act="netdev-test" data-v="'
        +esc(r.ip)+'" data-name="'+esc(r.name)+'">测试</button>':"")
      +(r.manualId?'<button class="mini red" data-act="netdev-del" data-id="'
        +r.manualId+'">删除</button>':"")
      +'</div>'}).join("")
   :'<p class="muted">这个类型暂无设备。</p>')
  +'<h3 style="margin-top:20px">添加接入设备</h3><div class="cols">'
  +'<label class="f"><span>设备名称</span><input id="netdev-name" placeholder="如 收银电脑"></label>'
  +'<label class="f"><span>类型</span><select id="netdev-type">'
  +["电脑","收银机","路由器","交换机","叫号屏","电子秤","其他设备"].map(function(t){
    return "<option>"+t+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>IP地址</span><input id="netdev-ip" placeholder="192.168.1.10"></label>'
  +'<label class="f"><span>位置</span><input id="netdev-place" placeholder="收银台 / 后厨"></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="netdev-add">添加设备</button></div>'
  +'<p class="muted">自动汇总 · 一键检测在线</p></div>';
 /* 一键自动划分网段（店面/客人/监控，真下发到企业路由器） */
 h+=segCardHtml();
 /* 客人 / 店面分网段 VLAN + IP冲突检测自动避开 */
 var plan=netPlan();
 var conflicts=ipConflictList();
 var planField=function(label,id,val,ph){
  return '<label class="f"><span>'+label+'</span><input id="'+id+'" value="'
   +esc(val)+'" placeholder="'+ph+'"></label>'};
 h+='<div class="card" id="netPlanCard" style="margin-top:18px">'
  +'<h3>客人 / 店面分网段（VLAN）</h3>'
  +'<div class="cols"><div>'
  +'<b>🏪 店面网络</b><div class="ap-sum" style="margin:8px 0 0">'
  +'<span>VLAN <b>'+esc(plan.storeVlan)+'</b></span>'
  +'<span>网段 <b>'+esc(plan.storeSubnet)+'</b></span>'
  +'<span>网关 <b>'+esc(plan.storeGateway)+'</b></span>'
  +'<span>DHCP池 <b>.'+plan.storeDhcpStart+'-.'+plan.storeDhcpEnd+'</b></span>'
  +'<span>SSID <b>'+esc(plan.storeSsid)+'</b></span></div>'
  +'<p class="muted">收银机、打印机、摄像头、AP、服务员手机都在这个网段，固定IP用 .11-.99。</p></div>'
  +'<div><b>🧑 客人网络</b><div class="ap-sum" style="margin:8px 0 0">'
  +'<span>VLAN <b>'+esc(plan.guestVlan)+'</b></span>'
  +'<span>网段 <b>'+esc(plan.guestSubnet)+'</b></span>'
  +'<span>网关 <b>'+esc(plan.guestGateway)+'</b></span>'
  +'<span>DHCP池 <b>.'+plan.guestDhcpStart+'-.'+plan.guestDhcpEnd+'</b></span>'
  +'<span>SSID <b>'+esc(plan.guestSsid)+'</b></span>'
  +'<span>访客隔离 <b>'+(plan.guestIsolation?"开":"关")+'</b></span></div>'
  +'<p class="muted">客人手机只在这个网段上网扫码，和店面设备隔开，互相摸不到。</p></div>'
  +'<div><b>📹 监控网络</b><div class="ap-sum" style="margin:8px 0 0">'
  +'<span>VLAN <b>'+esc(plan.camVlan)+'</b></span>'
  +'<span>网段 <b>'+esc(plan.camSubnet)+'</b></span>'
  +'<span>网关 <b>'+esc(plan.camGateway)+'</b></span>'
  +'<span>DHCP池 <b>.'+plan.camDhcpStart+'-.'+plan.camDhcpEnd+'</b></span></div>'
  +'<p class="muted">摄像头、硬盘录像机在这个网段，客人摸不到。</p></div></div>'
  +'<div class="cols" style="margin-top:8px">'
  +planField("店面VLAN ID","plan-store-vlan",plan.storeVlan,"10")
  +planField("店面网段","plan-store-subnet",plan.storeSubnet,"192.168.1.0/24")
  +planField("店面网关","plan-store-gateway",plan.storeGateway,"192.168.1.1")
  +planField("店面SSID","plan-store-ssid",plan.storeSsid,"店面网络")
  +planField("店面DHCP池起（末段）","plan-store-dhcp-start",plan.storeDhcpStart,"150")
  +planField("店面DHCP池止（末段）","plan-store-dhcp-end",plan.storeDhcpEnd,"250")
  +planField("客人VLAN ID","plan-guest-vlan",plan.guestVlan,"20")
  +planField("客人网段","plan-guest-subnet",plan.guestSubnet,"192.168.20.0/24")
  +planField("客人网关","plan-guest-gateway",plan.guestGateway,"192.168.20.1")
  +planField("客人SSID","plan-guest-ssid",plan.guestSsid,"客人WiFi")
  +planField("客人DHCP池起（末段）","plan-guest-dhcp-start",plan.guestDhcpStart,"100")
  +planField("客人DHCP池止（末段）","plan-guest-dhcp-end",plan.guestDhcpEnd,"250")
  +planField("监控VLAN ID","plan-cam-vlan",plan.camVlan,"30")
  +planField("监控网段","plan-cam-subnet",plan.camSubnet,"192.168.30.0/24")
  +planField("监控网关","plan-cam-gateway",plan.camGateway,"192.168.30.1")
  +planField("监控DHCP池起（末段）","plan-cam-dhcp-start",plan.camDhcpStart,"100")
  +planField("监控DHCP池止（末段）","plan-cam-dhcp-end",plan.camDhcpEnd,"250")
  +'</div>'
  +'<label class="switch"><input type="checkbox" id="plan-guest-isolation"'
  +(plan.guestIsolation?" checked":"")+'> 客人访客隔离（客人之间也互相摸不到）</label>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="plan-save">保存网段规划</button>'
  +'<button class="btn big" data-act="plan-auto">一键自动规划分网段</button>'
  +'<button class="btn big" data-act="plan-copy">复制路由器配置说明</button></div>'
  +'<label class="f" style="margin-top:12px"><span>路由器 / 交换机 / AP控制器照这个填</span>'
  +'<textarea id="plan-config" rows="7" readonly>'
  +esc("店面网络：VLAN "+plan.storeVlan+"，网段 "+plan.storeSubnet
   +"，网关 "+plan.storeGateway+"，DHCP池 ."+plan.storeDhcpStart
   +"-."+plan.storeDhcpEnd+"，SSID「"+plan.storeSsid+"」绑VLAN "+plan.storeVlan
   +"\n客人网络：VLAN "+plan.guestVlan+"，网段 "+plan.guestSubnet
   +"，网关 "+plan.guestGateway+"，DHCP池 ."+plan.guestDhcpStart
   +"-."+plan.guestDhcpEnd+"，SSID「"+plan.guestSsid+"」绑VLAN "+plan.guestVlan
   +(plan.guestIsolation?"，开访客隔离":"")
   +"\n监控网络：VLAN "+plan.camVlan+"，网段 "+plan.camSubnet
   +"，网关 "+plan.camGateway+"，DHCP池 ."+plan.camDhcpStart
   +"-."+plan.camDhcpEnd
   +"\n规则：客人VLAN只能上外网，禁止访问店面VLAN和监控VLAN；店面设备固定IP用 .11-.99，避开DHCP池。")
  +'</textarea></label>'
  +'<h3 style="margin-top:20px">IP冲突检测（'+(conflicts.length
    ?conflicts.length+" 处冲突":"无冲突")+'）</h3>'
  +(conflicts.length?conflicts.map(function(c){
     return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +'<span class="emo">⚠️</span><span>'+esc(c.text)+'</span></div>'}).join("")
   :'<p>🟢 没发现IP冲突，店面设备和客人网段分得清清楚楚。</p>')
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="ip-conflict-check">一键检测IP冲突</button>'
  +'<button class="btn big" data-act="ip-conflict-fix">自动避开冲突</button></div>'
  +(window._ipFixOut?'<div class="tool-code" style="margin-top:12px">'
    +esc(window._ipFixOut)+'</div>':"")
  +'<p class="muted">自动避开会给冲突的店面设备换店面网段空闲固定IP（.11-.99），换完记得把设备本身的IP也改成新IP；VLAN要在路由器/交换机/AP控制器里开启。</p>'
  +'</div>';
 /* AP 网络情况：速率 / 带宽 / 延迟 / 丢包 / 在线设备 / 流量 */
 if(!Array.isArray(S.apDevices))S.apDevices=[];
 var apNum=function(v){var n=parseFloat(v);return isNaN(n)?0:n};
 var apRate=function(v){v=apNum(v);return v>0?v+' <small>Mbps</small>':"—"};
 var apRateSub=function(v){v=apNum(v);
  return v>=1000?"≈ "+(v/1000).toFixed(2)+" Gbps":""};
 var apTraffic=function(gb){gb=apNum(gb);
  if(gb>=1)return gb.toFixed(2)+' <small>GB</small>';
  if(gb>0)return Math.round(gb*1024)+' <small>MB</small>';return "—"};
 var apOnList=S.apDevices.filter(function(a){return a.status==="online"});
 var apOn=apOnList.length;
 var apSum=function(k){return apOnList.reduce(function(t,a){
  return t+apNum(a[k])},0)};
 var apLat=apOnList.filter(function(a){
  return a.latency!==null&&a.latency!==undefined&&a.latency!==""});
 var apLoss=apOnList.filter(function(a){
  return a.loss!==null&&a.loss!==undefined&&a.loss!==""});
 var apEdit=S.apDevices.filter(function(a){
  return a.id===window._apEditId})[0]||null;
 var apVal=function(k){return apEdit&&apEdit[k]!==undefined&&apEdit[k]!==null
  ?esc(apEdit[k]):""};
 h+='<div class="card" id="apCard" style="margin-top:18px"><h3>AP网络情况（'
  +S.apDevices.length+' 台 · 在线 '+apOn+' · 离线 '
  +(S.apDevices.length-apOn)+'）</h3>'
  +'<div class="ap-sum">'
  +'<span>总下行速率（手填） <b>'+apSum("rateDown")+' Mbps</b></span>'
  +'<span>总上行速率（手填） <b>'+apSum("rateUp")+' Mbps</b></span>'
  +'<span>总带宽（手填） <b>'+apSum("bandwidth")+' Mbps</b></span>'
  +'<span>平均延迟（实测） <b>'+(apLat.length?Math.round(apLat.reduce(
     function(t,a){return t+apNum(a.latency)},0)/apLat.length)+" ms":"还没实测")+'</b></span>'
  +'<span>平均丢包（实测） <b>'+(apLoss.length?(apLoss.reduce(
     function(t,a){return t+apNum(a.loss)},0)/apLoss.length).toFixed(1)+"%":"还没实测")+'</b></span>'
  +'<span>带机数（手填） <b>'+apSum("clients")+' 台</b></span>'
  +'<span>总带机量（手填） <b>'+apSum("clients")+' / '+apSum("maxClients")+' 台'
  +(apSum("maxClients")>0?"（负载 "
    +Math.round(apSum("clients")/apSum("maxClients")*100)+"%）":"")+'</b></span>'
  +'<span>今日总流量（手填） <b>'+(apSum("trafficDown")+apSum("trafficUp")).toFixed(2)
  +' GB</b></span></div>'
  +'<div class="cols">'
  +'<label class="f"><span>AP名称</span><input id="ap-name" value="'+apVal("name")
  +'" placeholder="如 大厅AP"></label>'
  +'<label class="f"><span>品牌</span><select id="ap-brand">'
  +["TP-LINK","华为","H3C","锐捷","小米","其他"].map(function(b){
    return "<option "+(apEdit&&apEdit.brand===b?"selected":"")+">"+b+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>位置</span><input id="ap-place" value="'+apVal("place")
  +'" placeholder="大厅 / 包间 / 后厨"></label>'
  +'<label class="f"><span>IP地址</span><input id="ap-ip" value="'+apVal("ip")
  +'" placeholder="192.168.1.2"></label>'
  +'<label class="f"><span>频段</span><select id="ap-band">'
  +["双频","5G","2.4G"].map(function(b){
    return "<option "+(apEdit&&apEdit.band===b?"selected":"")+">"+b+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>信道</span><input id="ap-channel" value="'+apVal("channel")
  +'" placeholder="如 36 / 149"></label>'
  +'<label class="f"><span>下行速率（Mbps，手填）</span><input id="ap-rate-down" type="number" min="0" value="'
  +apVal("rateDown")+'" placeholder="866"></label>'
  +'<label class="f"><span>上行速率（Mbps，手填）</span><input id="ap-rate-up" type="number" min="0" value="'
  +apVal("rateUp")+'" placeholder="866"></label>'
  +'<label class="f"><span>带宽（Mbps，手填）</span><input id="ap-bandwidth" type="number" min="0" value="'
  +apVal("bandwidth")+'" placeholder="1000"></label>'
  +'<label class="f"><span>延迟（ms，实测）</span><input id="ap-latency" type="number" min="0" value="'
  +apVal("latency")+'" placeholder="点刷新实测"></label>'
  +'<label class="f"><span>丢包率（%，实测）</span><input id="ap-loss" type="number" min="0" max="100" value="'
  +apVal("loss")+'" placeholder="点刷新实测"></label>'
  +'<label class="f"><span>带机数（手填）</span><input id="ap-clients" type="number" min="0" value="'
  +apVal("clients")+'" placeholder="0"></label>'
  +'<label class="f"><span>带机量上限（台，手填）</span><input id="ap-max-clients" type="number" min="0" value="'
  +apVal("maxClients")+'" placeholder="如 64 / 128 / 256"></label>'
  +'<label class="f"><span>今日下行流量（GB，手填）</span><input id="ap-traffic-down" type="number" min="0" step="0.01" value="'
  +apVal("trafficDown")+'" placeholder="12.50"></label>'
  +'<label class="f"><span>今日上行流量（GB，手填）</span><input id="ap-traffic-up" type="number" min="0" step="0.01" value="'
  +apVal("trafficUp")+'" placeholder="3.20"></label>'
  +'<label class="f"><span>信号强度（%，手填）</span><input id="ap-signal" type="number" min="0" max="100" value="'
  +apVal("signal")+'" placeholder="85"></label>'
  +'<label class="f"><span>MAC地址</span><input id="ap-mac" value="'+apVal("mac")
  +'" placeholder="如 AA:BB:CC:DD:EE:FF"></label>'
  +'<label class="f"><span>发射功率</span><select id="ap-power">'
  +["自动","高","中","低"].map(function(p){
    return "<option "+(apEdit&&apEdit.power===p?"selected":"")+">"+p+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>店面SSID（绑店面网段VLAN10）</span><input id="ap-ssid-store" value="'
  +apVal("ssidStore")+'" placeholder="如 店面网络"></label>'
  +'<label class="f"><span>客人SSID（绑客人网段VLAN20）</span><input id="ap-ssid-guest" value="'
  +apVal("ssidGuest")+'" placeholder="如 客人WiFi"></label>'
  +'<label class="f"><span>漫游设置</span><select id="ap-roam">'
  +["开启漫游","关闭漫游"].map(function(p){
    return "<option "+(apEdit&&apEdit.roam===p?"selected":"")+">"+p+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>漫游切换信号阈值（dBm）</span><input id="ap-roam-db" type="number" value="'
  +apVal("roamDb")+'" placeholder="-70"></label></div>'
  +'<p class="muted">SSID绑定：店面SSID绑店面网段（VLAN10）、客人SSID绑客人网段（VLAN20）并开访客隔离，在AP控制器里照此设置；漫游开启后手机在AP之间自动切换不断线，阈值一般 -70dBm。</p>'
  +'<div class="row"><button class="btn pri big" data-act="ap-add">'
  +(apEdit?"保存AP修改":"添加AP")+'</button>'
  +(apEdit?'<button class="btn big" data-act="ap-edit-cancel">取消编辑</button>':"")
  +'<button class="btn big" data-act="ap-refresh">刷新网络情况</button></div>'
  +(S.apDevices.length?S.apDevices.map(function(a){
     var sig=Math.max(0,Math.min(100,a.signal||0));
     var bars=sig>=75?"▂▄▆█":sig>=50?"▂▄▆":sig>=25?"▂▄":"▂";
     var on=a.status==="online";
     var bw=apNum(a.bandwidth),rd=apNum(a.rateDown);
     var usePct=bw>0?Math.min(100,Math.round(rd/bw*100)):0;
     var maxC=apNum(a.maxClients),cli=apNum(a.clients);
     var loadPct=maxC>0?Math.round(cli/maxC*100):0;
     var tile=function(k,v,sub,bad){
      return '<div class="ap-metric"><div class="k">'+k+'</div>'
       +'<div class="v'+(bad?" ap-bad":"")+'">'+v+'</div>'
       +(sub?'<div class="s">'+sub+'</div>':"")+'</div>'};
     return '<div class="ap-item"><div class="row">'
      +'<span class="emo">'+(on?"🟢":a.status==="unknown"?"⚪":"🔴")+'</span>'
      +'<b>'+esc(a.name)+'</b><span class="muted">'+esc(a.brand||"")
      +(a.place?" · "+esc(a.place):"")+(a.ip?" · "+esc(a.ip):"")
      +(a.band?" · "+esc(a.band):"")+(a.channel?" · 信道"+esc(a.channel):"")
      +(a.mac?" · MAC "+esc(a.mac):"")+(a.power?" · 功率"+esc(a.power):"")
      +(a.ssidStore?" · 店面SSID "+esc(a.ssidStore):"")
      +(a.ssidGuest?" · 客人SSID "+esc(a.ssidGuest):"")
      +(a.roam?" · "+esc(a.roam)+(a.roamDb?" "+esc(a.roamDb)+"dBm":""):"")
      +'</span>'
      +'<span class="badge '+(on?"b-free":"b-off")+'">'
      +(on?"在线（实测）":a.status==="unknown"?"未测":"离线（实测）")+'</span>'
      +'<span>信号（手填） '+bars+' '+sig+'%</span>'
      +(a.lastSeen?'<span class="muted">'+esc(a.lastSeen)+'</span>':"")
      +'<span class="grow"></span>'
      +'<button class="mini" data-act="ap-test" data-id="'+a.id+'">测试</button>'
      +'<button class="mini" data-act="ap-edit" data-id="'+a.id+'">编辑</button>'
      +'<button class="mini red" data-act="ap-del" data-id="'+a.id+'">删除</button></div>'
      +'<div class="ap-net">'
      +tile("下行速率",on?apRate(a.rateDown):"—",apRateSub(a.rateDown))
      +tile("上行速率",on?apRate(a.rateUp):"—",apRateSub(a.rateUp))
      +tile("带宽",apRate(a.bandwidth),
        bw>0?"下行占用 "+usePct+"%":"")
      +tile("延迟",on&&a.latency!==null&&a.latency!==undefined&&a.latency!==""
        ?apNum(a.latency)+' <small>ms</small>':"—","",
        on&&apNum(a.latency)>100)
      +tile("丢包率",a.loss!==null&&a.loss!==undefined&&a.loss!==""
        ?apNum(a.loss)+' <small>%</small>':"—","",apNum(a.loss)>5)
      +tile("带机量",on?cli+(maxC>0?" / "+maxC:"")+' <small>台</small>':"—",
        maxC>0?"负载 "+loadPct+"%"+(loadPct>100?" · 已超上限":
          loadPct>=80?" · 接近上限":" · 还能带 "+(maxC-cli)+" 台"):"填带机量上限看负载",
        maxC>0&&loadPct>=90)
      +tile("今日下行流量",apTraffic(a.trafficDown),"")
      +tile("今日上行流量",apTraffic(a.trafficUp),
        "今日共 "+(apNum(a.trafficDown)+apNum(a.trafficUp)).toFixed(2)+" GB")
      +'</div>'
      +(bw>0?'<div class="muted" style="margin-top:9px;font-size:12.5px">带宽占用 '
        +usePct+'%</div><div class="ap-bar"><i style="width:'+usePct+'%"></i></div>':"")
      +(maxC>0?'<div class="muted" style="margin-top:9px;font-size:12.5px">带机负载 '
        +cli+" / "+maxC+" 台 · "+loadPct+'%</div>'
        +'<div class="ap-bar"><i style="width:'+Math.min(100,loadPct)+'%'
        +(loadPct>=90?";background:#c0392b":"")+'"></i></div>':"")
      +'</div>'}).join("")
   :'<p class="muted">暂无AP，上面添加后这里看每个AP的速率、带宽、延迟、丢包、在线设备和流量。</p>')
  +'<p class="muted">在线、延迟、丢包点「刷新网络情况 / 测试」按 IP 实测；'
  +'速率、带宽、带机数、流量、信号是手填（AP 控制器未对接，不冒充实测）。'
  +(location.protocol==="https:"
    ?"当前 https 页面被浏览器拦截，测不了局域网 AP，不会把 AP 标成离线；用本地版测或电脑 连通测试 AP 的 IP。"
    :"")+'</p></div>';
 h+=dvrHtml();
 return h}
function devPage(h,body){return h+body+"</div></div>"}
function vDevices(){
 var d=ensureDevices();
 if(!DEV_CATS.some(function(c){return c[1].some(function(x){
   return x[0]===deviceTab})}))deviceTab="printer";
 var h='<div class="row" style="margin-bottom:12px"><div class="sec-title" style="margin:0"><b>设备</b></div><span class="grow"></span>'+bulkBtn("device")+'</div>'
  +'<div class="mod-layout">'+catRailHtml("device",DEV_CATS,deviceTab,"dev-tab")
  +'<div class="mod-main">'+openTabsHtml("device",deviceTab,"dev-tab");
 if(deviceTab==="printer")return devPage(h,
  '<div class="card"><h3>一键装驱动</h3><p class="muted">选品牌装官网驱动 · 装完测试打印</p><div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn big" data-act="driver-open" data-url="https://www.gprinter.net/tmqd/">佳博 GP</button><button class="btn big pri" data-act="driver-run" data-v="xprinter-80">芯烨80 安装驱动（内置）</button><button class="btn big pri" data-act="driver-run" data-v="xprinter-58">芯烨58 安装驱动（内置）</button><button class="btn big" data-act="driver-open" data-url="https://www.hprt.com">汉印 HPRT</button><button class="btn big" data-act="driver-open" data-url="https://www.epson.com.cn">爱普生</button><button class="btn big" data-act="driver-open" data-url="https://www.canon.com.cn">佳能</button><button class="btn big" data-act="driver-open" data-url="https://www.brother.cn">兄弟</button><button class="btn big" data-act="driver-open" data-url="https://www.deli.com.cn">得力</button><button class="btn big" data-act="driver-open" data-url="https://www.sunmi.com">商米 SUNMI</button><button class="btn big" data-act="driver-open" data-url="https://www.dingjian.com">顶尖</button><button class="btn big" data-act="driver-open" data-url="https://www.tscprinters.com">TSC</button></div><button class="btn pri big" style="width:100%;margin-top:12px;font-size:20px;padding:16px" data-act="driver-universal">万能驱动预装（不用联网）</button><p class="muted">不知道品牌就用万能驱动：下载安装后点一键检测，自动识别打印机装驱动。</p></div>'
  +'<div class="card"><h3>打印机</h3>'
  +'<p class="muted">打印设置在打印模块</p>'
  +'<button class="btn pri big" data-act="go" data-v="printers">进入打印模块</button></div>');
 if(deviceTab==="netmon")return devPage(h,
  '<div class="card"><h3>网络监控</h3>'
  +'<p class="muted">网络设备在网络监控模块</p>'
  +'<button class="btn pri big" data-act="go" data-v="monitor">进入网络监控</button></div>');
 if(deviceTab==="scale")return devPage(h,vScale());
 if(NEW_DEV[deviceTab])return devPage(h,vNewDev(deviceTab));
 if(deviceTab==="drawer"){
  var w=d.drawer;
  return devPage(h,'<div class="cols"><div class="card"><h3>钱箱设置</h3>'
   +devSwitch("drawer-on","启用钱箱",w.on)
   +devSel("drawer-conn","连接方式",["打印机驱动","RJ11","USB","串口"],w.conn)
   +devSwitch("drawer-cash","现金结账自动开箱",w.cash)
   +devSwitch("drawer-change","找零时开箱",w.change)
   +devSwitch("drawer-manual","允许手动开箱",w.manual)
   +devIface("drawer")
   +'<button class="btn pri big" data-act="dev-save" data-k="drawer">保存钱箱设置</button></div>'
   +'<div class="card"><h3>钱箱测试</h3><div class="row">'
   +'<button class="btn teal big" data-act="dev-test" data-k="drawer">测试开箱</button></div>'
   +devResult("drawer")+"</div></div>")}
 if(deviceTab==="scanner"){
  var sc=d.scanner;
  return devPage(h,'<div class="cols"><div class="card"><h3>扫码枪设置</h3>'
   +devSwitch("scanner-on","启用扫码枪",sc.on)
   +devSel("scanner-conn","连接方式",["USB","蓝牙","2.4G无线","串口"],sc.conn)
   +devSel("scanner-mode","工作模式",["键盘模式","串口模式"],sc.mode)
   +devSwitch("scanner-enter","扫码后自动回车",sc.enter)
   +devIface("scanner")
   +'<button class="btn pri big" data-act="dev-save" data-k="scanner">保存扫码枪设置</button></div>'
   +'<div class="card"><h3>扫码测试</h3>'
   +'<label class="f"><span>条码 / 二维码内容</span><input id="scanner-code" placeholder="扫码或输入"></label>'
   +'<div class="row"><button class="btn teal big" data-act="dev-test" data-k="scanner">测试扫码</button></div>'
   +devResult("scanner")+"</div></div>")}
 if(deviceTab==="display"){
  var dp=d.display;
  return devPage(h,'<div class="cols"><div class="card"><h3>客显设置</h3>'
   +devSwitch("display-on","启用客显",dp.on)
   +devSel("display-type","客显类型",["VFD客显","LED客显","LCD双屏"],dp.type)
   +devSel("display-conn","连接方式",["USB","串口","HDMI双屏"],dp.conn)
   +devSwitch("display-amt","显示应收金额",dp.amt)
   +devSwitch("display-change","显示找零",dp.change)
   +devSwitch("display-welcome-on","显示欢迎语",dp.welcomeOn)
   +'<label class="f"><span>欢迎语</span><input id="display-welcome" value="'+esc(dp.welcome)+'"></label>'
   +devIface("display")
   +'<button class="btn pri big" data-act="dev-save" data-k="display">保存客显设置</button></div>'
   +'<div class="card"><h3>客显预览</h3>'
   +'<div class="receipt" style="max-width:none;text-align:center"><div class="rc-name" style="font-size:20px">'
   +esc(dp.welcomeOn?dp.welcome:S.store.name)+'</div>'
   +'<div class="callnum" style="font-size:44px;margin-top:10px">'+(dp.amt?"128.00":"—")+"</div>"
   +(dp.change?'<div class="muted">找零 0.00</div>':"")+"</div>"
   +'<div class="row" style="margin-top:14px"><button class="btn teal big" data-act="dev-test" data-k="display">测试显示</button></div>'
   +devResult("display")+"</div></div>")}
 if(deviceTab==="card"){
  var cd=d.card;
  return devPage(h,'<div class="cols"><div class="card"><h3>读卡器设置</h3>'
   +devSwitch("card-on","启用读卡器",cd.on)
   +devSel("card-type","读卡器类型",["会员卡读卡器","IC卡读卡器","ID卡读卡器","NFC读卡器"],cd.type)
   +devSel("card-conn","连接方式",["USB","蓝牙","串口"],cd.conn)
   +devSwitch("card-auto","刷卡自动查会员",cd.auto)
   +devIface("card")
   +'<button class="btn pri big" data-act="dev-save" data-k="card">保存读卡器设置</button></div>'
   +'<div class="card"><h3>读卡测试</h3><div class="row">'
   +'<button class="btn teal big" data-act="dev-test" data-k="card">测试读卡</button></div>'
   +devResult("card")+"</div></div>")}
 if(deviceTab==="bigscreen"){
  var bs=d.bigscreen;
  var bsTheme={"黑金":["#141519","#f3e9d2","#e3c98f"],"深色":["#101828","#eef2f7","#7dd3fc"],
   "浅色":["#f7f4ec","#26241f","#a97c3f"],"红色":["#7c130d","#fff3e0","#ffd166"]}[bs.theme]
   ||["#141519","#f3e9d2","#e3c98f"];
  var bsFont={"小":15,"中":18,"大":22,"特大":27}[bs.font]||22,bsBody="";
  if(bs.content==="叫号"){
   var cq=S.queue.filter(function(q){return q.status==="called"});
   var wq2=S.queue.filter(function(q){return q.status==="waiting"});
   var cnum=cq.length?cq[cq.length-1].num:(wq2.length?wq2[0].num:1);
   bsBody='<div style="text-align:center;margin-top:10px"><div style="font-size:'+bsFont+'px;opacity:.75">正在叫号</div>'
    +'<div style="font-size:'+Math.round(bsFont*2.6)+'px;font-weight:800;color:'+bsTheme[2]
    +';line-height:1.15">'+cnum+' 号</div></div>'}
  else if(bs.content==="菜单"){
   bsBody=S.dishes.slice(0,6).map(function(x){
    return '<div style="display:flex;justify-content:space-between;gap:14px;padding:5px 0;font-size:'
     +bsFont+'px"><span>'+esc(x.name)+'</span><b style="color:'+bsTheme[2]+'">'+money(x.price)+"</b></div>"}).join("")}
  else if(bs.content==="等位"||bs.content==="排队"){
   var wn=(S.waitCall||[]).filter(function(q){return q.status==="waiting"}).length;
   bsBody='<div style="text-align:center;margin-top:10px"><div style="font-size:'+bsFont+'px;opacity:.75">等候桌数</div>'
    +'<div style="font-size:'+Math.round(bsFont*2.6)+'px;font-weight:800;color:'+bsTheme[2]
    +';line-height:1.15">'+wn+' 桌</div></div>'}
  else if(bs.content==="营业数据"){
   var tb2=S.bills.filter(function(b){return billBizDate(b)===today()&&!b.voided});
   bsBody='<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;font-size:'+bsFont
    +'px"><span>今日单数</span><b style="color:'+bsTheme[2]+'">'+tb2.length+' 单</b></div>'
    +'<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;font-size:'+bsFont
    +'px"><span>今日营业额</span><b style="color:'+bsTheme[2]+'">'
    +money(tb2.reduce(function(s2,b){return s2+billGross(b)},0))+"</b></div>"}
  else{
   var bsItems=[];
   S.tables.forEach(function(t){(t.order||[]).forEach(function(i){
    if(i.status==="sent"&&!isTablewareItem(i))bsItems.push([t.name,i])})});
   bsBody=bsItems.length?bsItems.slice(0,8).map(function(x){
    return '<div style="display:flex;justify-content:space-between;gap:14px;padding:5px 0;font-size:'
     +bsFont+'px"><span>'+esc(x[0])+" · "+esc(x[1].name)+" ×"+x[1].qty
     +'</span><b style="color:'+bsTheme[2]+'">待制作</b></div>'}).join("")
    :'<div style="text-align:center;margin-top:10px;font-size:'+bsFont+'px;opacity:.75">暂无待制作后厨单</div>'}
  return devPage(h,'<div class="cols"><div class="card"><h3>显示大屏设置</h3>'
   +devSwitch("bigscreen-on","启用显示大屏",bs.on)
   +devSel("bigscreen-mode","大屏类型",["后厨大屏","叫号大屏","菜单大屏"],bs.mode)
   +devSel("bigscreen-conn","连接方式",["HDMI","网络IP","投屏"],bs.conn)
   +devSel("bigscreen-res","分辨率",["1280×720","1920×1080","2560×1440","3840×2160","1080×1920"],bs.res)
   +devSel("bigscreen-orient","横竖屏",["横屏","竖屏"],bs.orient)
   +devSel("bigscreen-content","显示内容",["后厨单","叫号","菜单","等位","营业数据"],bs.content)
   +devSel("bigscreen-font","字体大小",["小","中","大","特大"],bs.font)
   +devSel("bigscreen-theme","主题",["黑金","深色","浅色","红色"],bs.theme)
   +'<label class="f"><span>轮播间隔（秒）</span><input id="bigscreen-interval" type="number" min="3" max="120" step="1" value="'+bs.interval+'"></label>'
   +devRange("bigscreen-brightness","亮度",bs.brightness)
   +devRange("bigscreen-volume","音量",bs.volume)
   +devSwitch("bigscreen-auto","自动开关机",bs.autoOn)
   +'<div class="grid2"><label class="f"><span>开机时间</span><input id="bigscreen-on-time" type="time" value="'+esc(bs.onTime)+'"></label>'
   +'<label class="f"><span>关机时间</span><input id="bigscreen-off-time" type="time" value="'+esc(bs.offTime)+'"></label></div>'
   +devSwitch("bigscreen-reconnect","断线重连",bs.reconnect)
   +devIface("bigscreen")
   +'<button class="btn pri big" data-act="dev-save" data-k="bigscreen">保存显示大屏设置</button></div>'
   +'<div class="card"><h3>大屏预览 <span class="badge '+(bs.on?"b-free":"b-off")+'">'+(bs.on?"已启用":"未启用")+"</span></h3>"
   +'<div style="background:'+bsTheme[0]+";color:"+bsTheme[1]+';border-radius:14px;padding:18px 20px;overflow:hidden;filter:brightness('
   +(0.45+bs.brightness/100*0.55).toFixed(2)+");"
   +(bs.orient==="竖屏"?"max-width:280px;margin:0 auto;aspect-ratio:9/16":"aspect-ratio:16/9;min-height:220px")+'">'
   +'<div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;border-bottom:1px solid '
   +bsTheme[2]+'55;padding-bottom:8px;margin-bottom:8px"><b style="font-size:'+(bsFont+5)+'px">'
   +esc(S.store.name)+'</b><span style="font-size:'+Math.max(13,bsFont-4)+"px;color:"+bsTheme[2]+'">'
   +esc(bs.mode)+"</span></div>"+bsBody+"</div>"
   +'<div class="info-grid" style="margin-top:14px"><div><div class="l">连接状态</div><div class="v">'
   +(bs.on?"已启用":"未启用")+'</div></div><div><div class="l">连接方式</div><div class="v">'
   +esc(bs.conn)+(bs.conn==="网络IP"&&bs.ip?" · "+esc(bs.ip):"")
   +'</div></div><div><div class="l">分辨率</div><div class="v">'+esc(bs.res)+" · "+esc(bs.orient)+"</div></div></div>"
   +'<div class="row" style="margin-top:14px"><button class="btn teal big" data-act="dev-test" data-k="bigscreen">测试显示</button></div>'
   +devResult("bigscreen")+"</div></div>")}
 if(deviceTab==="caller"){
  var cl=d.caller;
  var cq2=S.queue.filter(function(q){return q.status==="called"});
  var wq3=S.queue.filter(function(q){return q.status==="waiting"});
  var clNum=cq2.length?cq2[cq2.length-1].num:(wq3.length?wq3[0].num:1);
  return devPage(h,'<div class="cols"><div class="card"><h3>叫号器设置</h3>'
   +devSwitch("caller-on","启用叫号器",cl.on)
   +devSel("caller-conn","连接方式（接口）",["网口","USB","串口","蓝牙","WiFi","3.5mm音频"],cl.conn)
   +'<div class="grid2"><label class="f"><span>网口/WiFi IP</span><input id="caller-ip" value="'+esc(cl.ip||"")+'" placeholder="如 192.168.1.50"></label>'
   +'<label class="f"><span>端口</span><input id="caller-port" value="'+esc(cl.port||"9100")+'" placeholder="如 9100"></label></div>'
   +devSel("caller-com","串口号",["COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8","COM9","COM10"],cl.com||"COM1")
   +devSel("caller-baud","波特率",["9600","19200","38400","57600","115200"],cl.baud||"9600")
   +'<div class="grid2"><label class="f"><span>USB设备名</span><input id="caller-usb" value="'+esc(cl.usbName||"")+'" placeholder="USB叫号器名称"></label>'
   +'<label class="f"><span>蓝牙设备名</span><input id="caller-bt" value="'+esc(cl.btName||"")+'" placeholder="蓝牙叫号器名称"></label></div>'
   +'<div class="hint">叫号机真机未测：设置可保存，测试叫号走系统语音；接真机验证后才算真连通。</div>' 
   +devRange("caller-volume","音量",cl.volume)
   +devSel("caller-voice","语音",["小助手"],cl.voice)
   +devSel("caller-rate","语速",["慢","正常","快"],cl.rate)
   +devSel("caller-repeat","重复次数",["1次","2次","3次"],cl.repeat)
   +'<h3 style="margin-top:18px">取餐号显示</h3>'
   +devSwitch("caller-show-num","显示取餐号",cl.showNum)
   +devSwitch("caller-show-table","显示桌号",cl.showTable)
   +devSwitch("caller-show-dish","显示菜品",cl.showDish)
   +'<div class="grid2"><label class="f"><span>叫号前缀</span><input id="caller-prefix" value="'+esc(cl.prefix)+'"></label>'
   +'<label class="f"><span>叫号后缀</span><input id="caller-suffix" value="'+esc(cl.suffix)+'"></label></div>'
   +'<h3 style="margin-top:18px">扫码叫号</h3>'
   +devSwitch("caller-scan-qr","扫制作单二维码自动叫号（读客户信息在系统设置→语音播报里设）",voiceCallCfg().on)
   +'<div class="row"><button class="btn teal big" data-act="call-scan-open">📷 扫制作单叫号</button></div>'
   +devIface("caller")
   +'<button class="btn pri big" data-act="dev-save" data-k="caller">保存叫号器设置</button></div>'
   +'<div class="card"><h3>取餐号预览 <span class="badge '+(cl.on&&callerVerified()?"b-free":cl.on?"b-busy":"b-off")+'">'+(cl.on&&callerVerified()?"已连接":cl.on?"未验证连接":"未连接")+"</span></h3>"
   +'<div class="receipt" style="max-width:none;text-align:center">'
   +(cl.showNum?'<div class="callnum" style="font-size:64px">'+clNum+" 号</div>":"")
   +(cl.showTable?'<div style="font-size:19px;margin-top:6px">'+esc((S.tables[0]||{}).name||"")+"</div>":"")
   +(cl.showDish&&S.dishes[0]?'<div style="font-size:19px;margin-top:6px">'+esc(S.dishes[0].name)+"</div>":"")
   +'<div style="font-size:22px;font-weight:700;margin-top:14px">'+esc(cl.prefix+clNum+cl.suffix)+"</div></div>"
   +'<div class="info-grid" style="margin-top:14px"><div><div class="l">连接状态</div><div class="v">'
   +(cl.on&&callerVerified()?"已连接":cl.on?"已保存设置· 系统语音":"未连接 · 系统语音")+'</div></div><div><div class="l">连接方式</div><div class="v">'+esc(cl.conn)
   +'</div></div><div><div class="l">音量</div><div class="v">'+cl.volume+"</div></div></div>"
   +'<div class="row" style="margin-top:14px"><button class="btn teal big" data-act="dev-test" data-k="caller">测试叫号</button></div>'
   +devResult("caller")+"</div></div>")}
 var pb=d.paybox;
 return devPage(h,'<div class="cols"><div class="card"><h3>支付盒设置</h3>'
  +devSwitch("paybox-on","启用支付盒",pb.on)
  +devSel("paybox-brand","支付盒品牌",["微信支付盒","支付宝蜻蜓","银联支付盒","拉卡拉","收钱吧","扫呗"],pb.brand)
  +devSel("paybox-conn","连接方式",["USB","蓝牙","网口","WiFi"],pb.conn)
  +'<label class="f"><span>设备号</span><input id="paybox-no" value="'+esc(pb.no)+'" placeholder="设备号"></label>'
  +devSwitch("paybox-wx","微信支付",pb.wx)
  +devSwitch("paybox-ali","支付宝",pb.ali)
  +devSwitch("paybox-union","银联云闪付",pb.union)
  +devIface("paybox")
   +'<button class="btn pri big" data-act="dev-save" data-k="paybox">保存支付盒设置</button></div>'
  +'<div class="card"><h3>收款测试</h3>'
  +'<label class="f"><span>测试金额（元）</span><input id="paybox-amt" type="number" min="0.01" step="0.01" value="1.00"></label>'
  +'<div class="row"><button class="btn teal big" data-act="dev-test" data-k="paybox">测试收款</button>'
  +(devTest.payboxState==="waiting"?'<button class="btn pri big" data-act="dev-test" data-k="paybox-ok">模拟支付成功</button>':"")
  +"</div>"+devResult("paybox")+"</div></div>")}
function vScale(){
 var st=S.settings,unit=scaleUnit();
 var weighed=S.dishes.filter(function(d){return d.weighed});
 var h='<div class="cols"><div class="card"><h3>电子秤设置</h3>'
  +'<label class="f"><span>默认品牌</span><select id="scale-brand">'
  +SCALE_BRANDS.map(function(b){return "<option "+(st.scaleBrand===b?"selected":"")+">"+b+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>连接方式</span><select id="scale-conn">'
  +["USB","蓝牙","网口","串口","一体机内置"].map(function(c){return "<option "+(st.scaleConn===c?"selected":"")+">"+c+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>称重单位</span><select id="scale-unit">'
  +Object.keys(SCALE_UNITS).map(function(u){return "<option "+(unit===u?"selected":"")+">"+u+"</option>"}).join("")+"</select></label>"
  +'<label class="switch"><input type="checkbox" id="scale-auto" '+(st.scaleAuto?"checked":"")+'> 自动取重</label>'
  +'<label class="switch"><input type="checkbox" id="scale-stable" '+(st.scaleStable?"checked":"")+'> 稳定后锁定</label>'
  +'<label class="switch"><input type="checkbox" id="scale-tare" '+(st.scaleTare?"checked":"")+'> 允许去皮 / 清零</label>'
  +devIface("scale")
  +'<button class="btn pri big" data-act="scale-save" style="margin-top:14px">保存电子秤设置</button>'
  +'</div>';
 h+='<div class="card"><h3>测试读数</h3>'
  +'<div class="callnum" id="scaleTestRead" style="font-size:52px">0.00 '+unit+'</div>'
  +'<div class="row" style="justify-content:center;margin:10px 0">'
  +'<button class="btn teal big" data-act="scale-test">自动取重测试</button>'
  +'<button class="btn big" data-act="scale-test-zero">去皮 / 清零</button></div>'
  +'<p class="muted" style="text-align:center"></p></div></div>';
 h+='<div class="card"><h3>称重菜品（'+weighed.length+' 道）</h3>'
  +(weighed.length?'<table><tr><th>菜名</th><th>分类</th><th>单价</th><th>会员价</th><th>状态</th></tr>'
    +weighed.map(function(d){return "<tr><td><b>"+esc(d.name)+"</b></td><td>"+esc(d.cat)+"</td><td>"+money(d.price)+"/斤</td><td>"+money(d.member)+"/斤</td><td>"+(d.soldout?"沽清":"在售")+"</td></tr>"}).join("")+"</table>"
    :'<p class="muted">暂无称重菜品</p>')
  +'<div class="row" style="margin-top:12px"><button class="btn" data-act="go" data-v="store">店面设置</button>'
  +'<button class="btn" data-act="go" data-v="biz">营业</button></div></div>';
 return h;
}
/* ---------- 桌码：放在小程序模块里，选模板批量生成 ---------- */
var TQ_TEMPLATES=[
 ["blackgold","黑金高级","深邃黑配香槟金，和系统黑金配色一套","#141519"],
 ["ink","宣纸水墨","米白宣纸底，桌号做成红色印章","#2b2620"],
 ["red","川味红金","热辣中国红配金字，川菜馆最对味","#7c130d"],
 ["mint","薄荷清新","浅绿留白，干净轻食感","#0b4f3a"],
 ["blue","雾蓝简约","白底蓝边，简约现代","#123a6d"],
 ["orange","暖橙食欲","暖橙渐变，看着就有食欲","#8a3a00"]];
var TQ_SIZES=[["small","小桌贴","贴桌面 · 约58mm"],["standard","标准台卡","立台卡 · 约85mm"],["large","大台卡","包间/大桌 · 约120mm"]];
function tqTpl(id){return TQ_TEMPLATES.filter(function(x){return x[0]===(id||S.store.tableQr.template)})[0]||TQ_TEMPLATES[0]}
function tableQrBase(){return ((S.store.orderLink||"").trim()||(S.store.memberLink||"").trim()).split("#")[0]}
function tableQrUrl(t){
 var rc=(S.store.relayCodes||{})[t.id];
 if(rc)return RELAY_API+"/order?code="+encodeURIComponent(rc);
 var base=tableQrBase();
 if(!base)return "table="+encodeURIComponent(t.name);
 return base+(base.indexOf("?")>=0?"&":"?")+"table="+encodeURIComponent(t.name)}
function tqSelected(){
 if(tqPicked===null)return S.tables.slice();
 return S.tables.filter(function(t){return tqPicked[t.id]})}
function tqReadInputs(){
 var l=document.getElementById("tq-link");if(!l)return;
 var lv=l.value.trim();
 if(!lv||/^https?:\/\//i.test(lv)||/^pages\//.test(lv))S.store.orderLink=lv;
 S.store.tableQr.title=document.getElementById("tq-title").value.trim()||"扫码点餐";
 S.store.tableQr.sub=""}
function tqRerender(){var v=viewEl(),y=v?v.scrollTop:0;render();if(viewEl())viewEl().scrollTop=y}
function tqMaterialize(){
 if(tqPicked!==null)return;tqPicked={};
 S.tables.forEach(function(t){tqPicked[t.id]=true})}
function tqCardHtml(t,tplId,mini){
 var cfg=S.store.tableQr,tpl=tqTpl(tplId);
 var size=mini?88:(cfg.size==="small"?132:cfg.size==="large"?212:168);
 return '<div class="tq-card tq-'+tpl[0]+(mini?" tq-mini":"")+'">'
  +(!mini&&safeQr(S.store.logo)?'<img loading="lazy" decoding="async" class="tq-logo" src="'+esc(safeQr(S.store.logo))+'" alt="店铺店标">':"")
  +'<div class="tq-store">'+esc(S.store.name)+"</div>"
  +'<div class="tq-qr"><div data-qr="'+esc(tableQrUrl(t))+'" data-size="'+size+'" data-dark="'+tpl[3]+'"></div></div>'
  +'<div class="tq-title">'+esc(cfg.title||"扫码点餐")+"</div>"
  +'<div class="tq-table"><b>'+esc(t.name)+"</b><small>"+esc(t.area)+"<br>"+esc(t.type)+" · "+t.seats+"人桌</small></div>"
  +(cfg.showPerk?'<div class="tq-perk">新会员券 '+S.store.joinCoupon+"（满"+S.store.joinCouponThreshold+"可用） · 赠 "+S.store.joinPoints+" 积分</div>":"")
  +(cfg.showPhone&&S.store.phone?'<div class="tq-perk">电话 '+esc(maskPhone(S.store.phone))+"</div>":"")
  +"</div>"}
function tqSheetHtml(){
 var cfg=S.store.tableQr,list=tqSelected();
 return '<div class="tq-sheet sz-'+cfg.size+'">'
  +list.map(function(t){return "<div>"+tqCardHtml(t)
    +'<div class="tq-url">'+(tableQrBase()?esc(tableQrUrl(t))
       :"桌号 "+esc(t.name))+"</div></div>"}).join("")+"</div>"}
/* 小程序模块桌码里的会员码：开关、样式、下载、打印，扫码办会员 */
function tqMemberHtml(){
 var cfg=S.store.tableQr;
 if(cfg.memberOn==null)cfg.memberOn=true;
 if(!cfg.memberTemplate)cfg.memberTemplate=cfg.template;
 if(!cfg.memberTitle)cfg.memberTitle="扫码办会员";
 if(!cfg.memberSize)cfg.memberSize="standard";
 ensureMemberCfg();
 var sc=memSchemeOn();
 var gift=sc?([sc.giftCoupon?"送满"+(sc.giftThreshold||0)+"减"+sc.giftCoupon+"券":"",
   sc.giftPoints?"送"+sc.giftPoints+"积分":"",
   sc.giftBalance?"送余额"+money(sc.giftBalance):""].filter(Boolean).join(" · ")
   ||"会员价 · 积分 · 生日礼"):"会员价 · 积分 · 生日礼";
 var sizePx=cfg.memberSize==="small"?150:cfg.memberSize==="large"?230:190;
 var h='<div id="tqMember" style="margin-top:26px;padding-top:18px;border-top:1px solid var(--line)">'
  +'<div class="row"><h3 style="margin:0">会员码（扫码办会员）</h3>'
  +'<span class="badge '+(cfg.memberOn?"b-free":"b-gray")+'">'
  +(cfg.memberOn?"已启用":"已关闭")+"</span>"
  +'<span class="grow"></span>'
  +'<button class="btn '+(cfg.memberOn?"":"pri")+'" data-act="tq-member-toggle">'
  +(cfg.memberOn?"关闭会员码":"启用会员码")+"</button></div>"
  +'<p class="muted">扫码办会员 · 赠送自动到账；'
  +"链接自动生成，不用填。</p>";
 if(!cfg.memberOn)return h+"</div>";
 h+='<div class="cols"><label class="f"><span>会员码标题</span>'
  +'<input id="tq-member-title" value="'+esc(cfg.memberTitle)+'"></label>'
  +'<label class="f"><span>会员码尺寸</span><select id="tq-member-size">'
  +TQ_SIZES.map(function(s){
    return '<option value="'+s[0]+'"'+(cfg.memberSize===s[0]?" selected":"")+">"
     +s[1]+" · "+s[2]+"</option>"}).join("")+"</select></label></div>"
  +'<b style="display:block;margin:12px 0 10px">会员码样式</b>'
  +'<div class="row" style="flex-wrap:wrap">'
  +TQ_TEMPLATES.map(function(tpl){
    return '<button class="tq-pick'+(cfg.memberTemplate===tpl[0]?" on":"")
     +'" data-act="tq-member-template" data-id="'+tpl[0]+'" aria-pressed="'
     +(cfg.memberTemplate===tpl[0])+'">'
     +(cfg.memberTemplate===tpl[0]?"✓ ":"")+tpl[1]+"</button>"}).join("")
  +"</div>"
  +'<div class="row" style="margin-top:16px;align-items:flex-start">'
  +'<div id="tqMemberCard" style="text-align:center;padding:22px 26px;border-radius:20px;'
  +'background:#fff;border:2px solid var(--primary);width:fit-content">'
  +'<div style="font-weight:800;font-size:20px">'+esc(S.store.name)+"</div>"
  +'<div style="font-size:17px;margin:4px 0 12px">'+esc(cfg.memberTitle)+"</div>"
  +'<div data-qr="'+esc(memberJoinUrl())+'" data-size="'+sizePx
  +'" style="display:inline-block"></div>'
  +'<div class="muted" style="margin-top:12px">'+esc(gift)+"</div></div>"
  +'<div><div class="row">'
  +'<button class="btn pri big" data-act="tq-member-save">保存会员码设置</button>'
  +'<button class="btn teal big" data-act="tq-member-download">下载会员码图片</button>'
  +'<button class="btn big" data-act="tq-member-print">打印会员码</button>'
  +'<button class="btn" data-act="preview-join">预览办会员页</button></div>'
  +'<p class="muted" style="margin-top:10px">'
  +"赠送在会员卡方案设置里改</p></div></div>";
 return h+"</div>"}
function tqMemberDownload(){
 var card=document.getElementById("tqMemberCard");
 var qrCanvas=card?card.querySelector("canvas"):null;
 var qrImg=card?card.querySelector("img"):null;
 var cfg=S.store.tableQr;
 function draw(qrDraw){
  var c=document.createElement("canvas");c.width=640;c.height=820;
  var x=c.getContext("2d");
  x.fillStyle="#ffffff";x.fillRect(0,0,640,820);
  x.strokeStyle="#a97c3f";x.lineWidth=6;x.strokeRect(14,14,612,792);
  x.fillStyle="#191b20";x.textAlign="center";
  x.font="800 44px sans-serif";x.fillText(S.store.name,320,110);
  x.font="700 38px sans-serif";x.fillText(cfg.memberTitle||"扫码办会员",320,175);
  qrDraw(x,120,215,400,400);
  x.font="28px sans-serif";x.fillStyle="#7c7769";
  x.fillText("扫码办会员 · 赠送自动到账",320,700);
  var a=document.createElement("a");
  a.href=c.toDataURL("image/png");a.download=S.store.name+"-会员码.png";a.click();
  toast("会员码图片已下载")}
 if(qrCanvas)draw(function(x,dx,dy,w,h){x.drawImage(qrCanvas,dx,dy,w,h)});
 else if(qrImg&&qrImg.src){
  var im=new Image();
  im.onload=function(){draw(function(x,dx,dy,w,h){x.drawImage(im,dx,dy,w,h)})};
  im.onerror=function(){toast("会员码图片生成失败，用打印会员码")};
  im.src=qrImg.src}
 else toast("会员码还没生成出来，稍等再下载")}
function tqSectionHtml(){
 var cfg=S.store.tableQr,sel=tqSelected();
 var sample=S.tables[0]||{name:"A1",area:"大厅",type:"四人桌",seats:4};
 var visible=S.tables.filter(function(t){return tqArea==="全部"||t.area===tqArea});
 function tog(key,label){return '<button class="tq-pick'+(cfg[key]?" on":"")+'" data-act="tq-toggle" data-k="'+key
  +'" aria-pressed="'+!!cfg[key]+'">'+(cfg[key]?"✓ ":"")+label+"</button>"}
 var h='<div id="tqSection" style="margin-top:22px;padding-top:18px;border-top:1px solid var(--line)"><h3>桌码批量生成</h3>'
  +'<div class="row" style="margin:10px 0 16px"><input id="tq-verify-code" class="grow" placeholder="桌码" aria-label="验桌码" value="'+esc(cloudVerifyCode)+'">'
  +'<button class="btn pri big" data-act="tq-verify">验桌码</button>'
  +(cloudVerifyMsg?'<b style="color:'+(cloudVerifyOk===true?"#35b558":"#e05a4e")+'">'
    +esc(cloudVerifyMsg)+'</b>':"")+'</div>';
 if(!tableQrBase()&&!Object.keys(S.store.relayCodes||{}).length)h+='<div class="tq-warn">暂无扫码点餐链接</div>';
 h+='<div class="row" style="margin:10px 0"><button class="btn pri big" data-act="relay-codes">生成云中继桌码（客人流量扫码）</button>'
  +'<button class="btn big" data-act="relay-publish">发布菜单到云中继</button>'
  +'<button class="btn big" data-act="sync-now">立即云同步</button>'
  +(relayMsg?'<b>'+esc(relayMsg)+'</b>':"")+(syncMsg?'<span class="muted">'+esc(syncMsg)+'</span>':"")+'</div>';
 h+='<div class="cols"><label class="f"><span>扫码点餐链接</span>'
  +'<input id="tq-link" value="'+esc(S.store.orderLink)+'" placeholder="点餐链接"></label>'
  +'<label class="f"><span>桌码主标题</span><input id="tq-title" value="'+esc(cfg.title)+'"></label>'
  +'</div>'
  +'<div class="row" style="margin:4px 0 16px"><button class="btn pri" data-act="tq-save">保存桌码设置</button>'
  +tog("showPerk","显示会员券")+tog("showPhone","显示电话")+"</div>";
 h+='<b style="display:block;margin-bottom:10px">模板</b>'
  +'<div class="tq-templates">'+TQ_TEMPLATES.map(function(tpl){
    return '<button class="tq-tpl'+(cfg.template===tpl[0]?" on":"")+'" data-act="tq-template" data-id="'+tpl[0]
     +'" aria-pressed="'+(cfg.template===tpl[0])+'">'+tqCardHtml(sample,tpl[0],true)
     +'<span class="tq-tpl-name">'+tpl[1]
     +(cfg.template===tpl[0]?'<span class="badge b-free">使用中</span>':"")+"</span>"
     +"</button>"}).join("")+"</div>";
 h+='<div class="row" style="margin:18px 0 10px"><b>桌码尺寸</b>'
  +TQ_SIZES.map(function(s){return '<button class="tq-pick'+(cfg.size===s[0]?" on":"")
    +'" data-act="tq-size" data-id="'+s[0]+'" aria-pressed="'+(cfg.size===s[0])+'">'+s[1]+" · "+s[2]+"</button>"}).join("")+"</div>";
 h+='<div class="row" style="margin:14px 0 10px"><b>选桌台</b>'
  +["全部"].concat(S.areas).map(function(a){return '<button class="tq-pick'+(tqArea===a?" on":"")
    +'" data-act="tq-area" data-a="'+esc(a)+'" aria-pressed="'+(tqArea===a)+'">'+esc(a)+"</button>"}).join("")
  +'<span class="grow"></span><button class="btn" data-act="tq-pick-all">全选</button>'
  +'<button class="btn" data-act="tq-pick-none">清空</button></div>'
  +'<div class="row">'+visible.map(function(t){
     var on=tqPicked===null||!!tqPicked[t.id];
     return '<button class="tq-pick'+(on?" on":"")+'" data-act="tq-pick" data-id="'+t.id
      +'" aria-pressed="'+on+'">'+(on?"✓ ":"")+esc(t.name)+" · "+esc(t.area)+"</button>"}).join("")+"</div>"
  +'<div class="row" style="margin-top:16px"><button class="btn pri big" data-act="tq-generate">批量生成桌码（已选 '
  +sel.length+" / "+S.tables.length+' 桌）</button>'
  +'</div>';
 if(tqGenerated&&sel.length){
  h+='<div id="tqSheet" style="margin-top:22px"><div class="row no-print" style="margin-bottom:14px">'
   +"<b>已生成 "+sel.length+" 张桌码</b><span class=\"muted\">"+tqTpl()[1]+" · "
   +(TQ_SIZES.filter(function(s){return s[0]===cfg.size})[0]||TQ_SIZES[1])[1]+"</span>"
   +'<span class="grow"></span><button class="btn teal" data-act="tq-print">打印版预览</button>'
   +'<button class="btn" data-act="tq-export">导出桌码清单</button></div>'
   +tqSheetHtml()+"</div>"}
 h+=tqMemberHtml();
 return h+"</div>"}
function tqPrintHtml(){
 var cfg=S.store.tableQr,sel=tqSelected();
 return '<div class="row no-print" style="margin-bottom:16px"><button class="btn" data-act="tq-print-back">← 返回小程序</button>'
  +"<b>桌码打印版 · "+sel.length+" 张 · "+tqTpl()[1]+"</b>"
  +'</div>'
  +tqSheetHtml()}
