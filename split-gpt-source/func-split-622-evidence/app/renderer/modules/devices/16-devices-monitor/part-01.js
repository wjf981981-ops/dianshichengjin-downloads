/* split-deep2: modules/devices/16-devices-monitor.js 第2-796行 (part 1/3), 须按 loader 顺序加载, 函数体逐字未改 */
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
function __fsc4196(L){
L.spec=(NEW_DEV[L.k]);L.cfg=(ensureDevices()[L.k]);
L.fields=(L.spec.fields.map(function(f){
  var id=L.k+"-"+f[0];
  if(f[2]==="switch")return devSwitch(id,f[1],L.cfg[f[0]]);
  if(f[2]==="sel")return devSel(id,f[1],f[3],L.cfg[f[0]]);
  if(f[2]==="range")return devRange(id,f[1],L.cfg[f[0]]);
  if(f[2]==="num")return '<label class="f"><span>'+f[1]+'</span><input id="'+id
   +'" type="number" value="'+L.cfg[f[0]]+'"></label>';
  return '<label class="f"><span>'+f[1]+'</span><input id="'+id+'" value="'
   +esc(L.cfg[f[0]])+'" placeholder="'+esc(f[3]||"")+'"></label>'}).join(""));
return {__r:1,v:('<div class="cols"><div class="card"><h3>'+L.spec.name+"设置</h3>"
  +devSwitch(L.k+"-on","启用"+L.spec.name,L.cfg.on)+L.fields+devIface(L.k)
  +'<button class="btn pri big" data-act="dev-save" data-k="'+L.k+'" style="margin-top:14px">保存'
  +L.spec.name+"设置</button></div>"
  +'<div class="card"><h3>'+L.spec.name+'测试 <span class="badge '+(L.cfg.on?"b-free":"b-off")+'">'
  +(L.cfg.on?"已启用":"未启用")+"</span></h3>"
  +'<div class="info-grid"><div><div class="l">连接状态</div><div class="v">'
  +(L.k==="kds"?(typeof kdsLanBridge==="function"&&kdsLanBridge()?"局域网桥已连接"
    :(typeof cloudToken==="function"&&cloudToken()?"云中继推送中 · 独立端待确认":"未接通 · 独立KDS端未连接"))
    :(L.cfg.on?"已启用":"未启用"))+'</div></div><div><div class="l">接口</div><div class="v">'
  +esc(L.cfg.iface)+"</div></div>"
  +(L.k==="sensor"?'<div><div class="l">温度（模拟读数 · 未接通）</div><div class="v">'+L.cfg.temp
     +'℃</div></div><div><div class="l">湿度（模拟读数 · 未接通）</div><div class="v">'+L.cfg.humi+"%</div></div>"
    :L.k==="robot"?'<div><div class="l">电量（模拟读数 · 未接通）</div><div class="v">'+L.cfg.battery+"%</div></div>":"")
  +"</div>"
  +'<div class="row" style="margin-top:14px"><button class="btn teal big" data-act="dev-test" data-k="'
  +L.k+'">'+L.spec.test+"</button></div>"
  +devResult(L.k)+"</div></div>")}
}
function vNewDev(k){var L={__this:this,__args:arguments};L.k=k;var __hs=[__fsc4196];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* 监控摄像头：海康 / 大华 / 萤石 / 乐橙，正式接入需摄像头与平台授权 */
function ensureCameras(){
 if(!Array.isArray(S.cameras))S.cameras=[];
 if(!Array.isArray(S.cameraSnaps))S.cameraSnaps=[];
 return S.cameras}
function __fsc4195(L){
ensureCameras();
L.cur=(S.cameras.filter(function(c){
  return c.id===window._cameraId})[0]||S.cameras[0]||null);
if(L.cur)window._cameraId=L.cur.id;
L.h=('<div class="card" style="border:1px solid rgba(201,168,106,.65)">'
  +'<h3>监控摄像头对接</h3>'
  +'<p class="muted" style="margin-top:0">支持海康威视、大华、萤石、乐橙。'
  +'正式接入需摄像头授权：先在对应平台（萤石开放平台 / 乐橙开放平台 / 海康大华平台）'
  +'完成设备授权，拿到可播放的 HLS 地址填到下面，实时画面、回放、抓拍才能用。'
  +'RTSP 地址浏览器不能直接播，需平台转 HLS。不要把摄像头密码写进播放地址发给别人。</p>'
  +'<div class="cols">'
  +'<label class="f"><span>摄像头名称</span><input id="cam-name" value="'
  +esc(L.cur?L.cur.name:"")+'" placeholder="如 收银台摄像头"></label>'
  +'<label class="f"><span>品牌</span><select id="cam-brand">'
  +["海康威视","大华","萤石","乐橙"].map(function(b){
    return "<option "+(L.cur&&L.cur.brand===b?"selected":"")+">"+b+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>位置</span><input id="cam-place" value="'
  +esc(L.cur?L.cur.place:"")+'" placeholder="收银台 / 大厅 / 后厨"></label>'
  +'<label class="f"><span>设备序列号</span><input id="cam-serial" value="'
  +esc(L.cur?L.cur.serial:"")+'" placeholder="平台授权的设备序列号"></label>'
  +'<label class="f"><span>IP地址</span><input id="cam-ip" value="'
  +esc(L.cur?L.cur.ip:"")+'" placeholder="192.168.1.64"></label>'
  +'<label class="f"><span>授权状态</span><select id="cam-auth">'
  +["未授权","已授权"].map(function(a){
    return "<option "+(L.cur&&L.cur.auth===a?"selected":"")+">"+a+"</option>"}).join("")
  +'</select></label></div>'
  +'<label class="f"><span>实时画面地址（授权后平台给的 HLS 播放地址）</span>'
  +'<input id="cam-stream" value="'+esc(L.cur?L.cur.stream:"")+'" placeholder="https://…/live.m3u8"></label>'
  +'<label class="f"><span>回放地址（平台回放 HLS 地址，可空）</span>'
  +'<input id="cam-playback" value="'+esc(L.cur?L.cur.playback:"")+'" placeholder="https://…/playback.m3u8"></label>'
  +'<div class="row"><button class="btn pri big" data-act="camera-save">保存摄像头</button>'
  +'<button class="btn big" data-act="camera-add">新增摄像头</button>'
  +(L.cur?'<button class="btn danger" data-act="camera-del" data-id="'+L.cur.id+'">删除</button>':"")
  +'</div>'
  +(S.cameras.length?'<div class="row" style="margin-top:12px">'
   +S.cameras.map(function(c){
     return '<button class="btn'+(L.cur&&c.id===L.cur.id?" pri":"")
      +'" data-act="camera-pick" data-id="'+c.id+'">'
      +esc(c.name||c.brand)+" · "+esc(c.place||"")+" · "+esc(c.auth||"未授权")
      +"</button>"}).join("")+"</div>":"")
  +'</div>');
L.h+='<div class="cols"><div class="card"><h3>实时画面'
  +(L.cur?' · '+esc(L.cur.name||L.cur.brand):"")+'</h3>'
  +(L.cur&&L.cur.stream
   ?'<video id="camVideo" controls autoplay muted playsinline '
    +'style="width:100%;aspect-ratio:16/9;background:#000;border-radius:14px" src="'
    +esc(L.cur.stream)+'"></video>'
   :'<div style="aspect-ratio:16/9;display:grid;place-items:center;background:#141519;'
    +'color:#e8cf9e;border-radius:14px;text-align:center;padding:20px">'
    +'暂无实时画面<br><span style="color:rgba(245,241,230,.6);font-size:13.5px">'
    +'完成摄像头授权后填 HLS 播放地址保存，这里显示实时画面</span></div>')
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="camera-snapshot">抓拍</button>'
  +'<button class="btn big" data-act="camera-live">看实时</button></div></div>';
L.h+='<div class="card"><h3>录像回放</h3>'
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
return {__r:1,v:(L.h)}
}
function vCamera(){var L={__this:this,__args:arguments};var __hs=[__fsc4195];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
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
function __fsc103533(__fsL103532){
__fsL103532.setStep=function setStep(i,status,detail){
  var j=window._segJob;if(!j)return;
  j.steps[i].status=status;
  if(detail!==undefined)j.steps[i].detail=detail;render()};
__fsL103532.fail=function fail(i,reason){
  __fsL103532.setStep(i,"fail",reason);
  var j=window._segJob;j.running=false;j.result="fail";j.reason=reason;
  log("一键划分网段失败",__fsL103532.cfg.brand+" "+__fsL103532.cfg.ip+"："+reason);
  save();render();toast("一键划分没成功，原因看进度里标红那步")};
}
function __fsc103541(__fsL103532){
if(!__fsL103532.r.readable){
      __fsL103532.__up.__up.__up.__up.fail(7,"下发都返回成功，但验证查询读不到返回，无法确认，"
       +"按未确认处理。去爱快后台 VLAN设置 核对 10/20/30 三个VLAN都在，"
       +"在就是成功了。");
      return {__r:1,v:undefined};}
__fsL103532.foundIds=({});__fsL103532.parsed=(null);
try{__fsL103532.parsed=JSON.parse(__fsL103532.r.text)}catch(e){}
(function walk(node){
      if(!node||typeof node!=="object")return;
      if(Array.isArray(node)){node.forEach(walk);return}
      var vid=node.vlan_id!==undefined?node.vlan_id
       :(node.vlanId!==undefined?node.vlanId:node.vid);
      if(vid!==undefined&&vid!==null&&vid!=="")
       __fsL103532.foundIds[String(vid)]=node;
      Object.keys(node).forEach(function(k){walk(node[k])})})(__fsL103532.parsed);
}
function __fsc103542(__fsL103532){
__fsL103532.missing=(SEG_SCHEME.filter(function(s){
      var node=__fsL103532.foundIds[String(s.vlan)];
      if(!node)return true;
      var ip=node.ip_addr||node.ip||node.gateway||"";
      return ip&&String(ip)!==s.gateway}));
if(!__fsL103532.parsed||__fsL103532.missing.length){
      __fsL103532.__up.__up.__up.__up.fail(7,(!__fsL103532.parsed?"验证返回解析不了，无法确认三个VLAN建好"
        :"验证没查到 VLAN "
         +__fsL103532.missing.map(function(s){return s.vlan}).join("、")
         +"（或网关对不上）")
       +"，不能算成功，去爱快后台 VLAN设置 核对后手动补。");
      return {__r:1,v:undefined};}
__fsL103532.__up.__up.__up.__up.setStep(7,"ok","已查到 VLAN10 / 20 / 30，配置生效");
__fsL103532.plan=(netPlan());
__fsL103532.plan.storeVlan=10;
__fsL103532.plan.storeSubnet="192.168.10.0/24";
__fsL103532.plan.storeGateway="192.168.10.1";
__fsL103532.plan.storeDhcpStart=150;
__fsL103532.plan.storeDhcpEnd=250;
__fsL103532.plan.guestVlan=20;
__fsL103532.plan.guestSubnet="192.168.20.0/24";
__fsL103532.plan.guestGateway="192.168.20.1";
__fsL103532.plan.guestDhcpStart=100;
__fsL103532.plan.guestDhcpEnd=250;
__fsL103532.plan.guestIsolation=true;
__fsL103532.plan.camVlan=30;
__fsL103532.plan.camSubnet="192.168.30.0/24";
__fsL103532.plan.camGateway="192.168.30.1";
__fsL103532.plan.camDhcpStart=100;
__fsL103532.plan.camDhcpEnd=250;
if(!Array.isArray(S.settings.netWizardDone))
      S.settings.netWizardDone=[];
S.settings.netWizardDone[0]=true;
__fsL103532.job=(window._segJob);
__fsL103532.job.running=false;
__fsL103532.job.result="ok";
__fsL103532.job.reason="三个网段已下发并验证。AP上把店面SSID绑VLAN10、客人SSID绑VLAN20，"
      +"收银机/打印机/摄像头改到新网段或改自动获取IP。";
log("一键划分网段成功",__fsL103532.__up.__up.__up.__up.cfg.brand+" "+__fsL103532.__up.__up.__up.__up.cfg.ip
      +" VLAN10店面192.168.10 VLAN20客人192.168.20 VLAN30监控192.168.30");
save();
render();
toast("一键划分成功：店面10段、客人20段、监控30段")
}
function __fsd103540(Lup,__this,__args,r){var __fsL103532={__up:Lup,__this:__this,__args:__args};__fsL103532.r=r;var __hs=[__fsc103541,__fsc103542];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103532);if(__o&&__o.__r)return __o.v}}
function __fsp103539(__fsL103532){return (function (r){return __fsd103540(__fsL103532,this,arguments,r)})}
function __fsc103543(__fsL103532){
__fsL103532.__up.__up.__up.setStep(6,"ok","客人 192.168.20.0/24 禁访店面和监控");
__fsL103532.__up.__up.__up.setStep(7,"run","正在查询验证…");
void((__fsL103532.__up.call("vlan","show",{TYPE:"data,total"})).then(__fsp103539(__fsL103532)));
}
function __fsd103538(Lup,__this,__args){var __fsL103532={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc103543];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103532);if(__o&&__o.__r)return __o.v}}
function __fsc103544(__fsL103532){
__fsL103532.call=function call(func,action,param){
    return segFetch(__fsL103532.__up.__up.base+"/Action/call",JSON.stringify(
     {func_name:func,action:action,param:param}))};
__fsL103532.segStep=function segStep(idx){
    if(idx>=SEG_SCHEME.length){__fsL103532.firewall();return}
    var s=SEG_SCHEME[idx],step=3+idx;
    __fsL103532.__up.__up.setStep(step,"run","正在下发 VLAN"+s.vlan+"…");
    __fsL103532.call("vlan","add",{vlan_id:String(s.vlan),vlan_name:s.key,
     interface:__fsL103532.__up.__up.cfg.lan||"lan1",ip_addr:s.gateway,
     netmask:"255.255.255.0",comment:"点食成金一键划分"})
    .then(function(r1){
     var j1=segJsonOk(r1);
     if(!r1.readable||!j1||j1.err){
      __fsL103532.__up.__up.fail(step,"VLAN"+s.vlan+" 下发没确认成功："
       +(!r1.readable?"读不到路由器返回（跨域/超时），去爱快后台 VLAN设置 核对有没有建上，别重复点"
        :j1.err+"（可能VLAN"+s.vlan+"已存在，或绑定接口 "+(__fsL103532.__up.__up.cfg.lan||"lan1")
         +" 不对，去后台核对）"));
      return}
     __fsL103532.call("dhcp_server","add",{pool_name:s.key+"_pool",
      interface:"vlan"+s.vlan,start_addr:s.seg+"."+s.dhcpStart,
      end_addr:s.seg+"."+s.dhcpEnd,gateway:s.gateway,
      dns1:__fsL103532.__up.__up.dns.primary,dns2:__fsL103532.__up.__up.dns.secondary,netmask:"255.255.255.0"})
     .then(function(r2){
      var j2=segJsonOk(r2);
      if(!r2.readable||!j2||j2.err){
       __fsL103532.__up.__up.fail(step,"VLAN"+s.vlan+" 已建，但 DHCP池下发没确认成功："
        +(!r2.readable?"读不到路由器返回，去后台 DHCP服务端 核对"
         :j2.err+"（去后台 DHCP服务端 手动建 "+s.seg+"."+s.dhcpStart
          +"-"+s.seg+"."+s.dhcpEnd+" 池）"));
       return}
      __fsL103532.__up.__up.setStep(step,"ok","VLAN"+s.vlan+" "+s.seg+".0/24 · DHCP "
       +s.seg+"."+s.dhcpStart+"-"+s.seg+"."+s.dhcpEnd
       +" · DNS "+__fsL103532.__up.__up.dns.primary+" / "+__fsL103532.__up.__up.dns.secondary);
      segStep(idx+1)})})};
}
function __fsc103545(__fsL103532){
__fsL103532.firewall=function firewall(){
    __fsL103532.__up.__up.setStep(6,"run","正在下发隔离规则…");
    var rules=[["192.168.10.0/24","店面"],["192.168.30.0/24","监控"]];
    function one(i){
     if(i>=rules.length){__fsL103532.verify();return}
     __fsL103532.call("acl","add",{acl_name:"guest_deny_"+(i===0?"store":"cam"),
      action:"deny",src_addr:"192.168.20.0/24",dst_addr:rules[i][0],
      protocol:"all",comment:"客人隔离：禁访"+rules[i][1]})
     .then(function(r){
      var j=segJsonOk(r);
      if(!r.readable||!j||j.err){
       __fsL103532.__up.__up.fail(6,"客人禁访"+rules[i][1]+"规则没确认成功："
        +(!r.readable?"读不到路由器返回，去后台 ACL 核对"
         :j.err+"（去后台安全设置/ACL手动加：源192.168.20.0/24 禁止访问 "
          +rules[i][0]+"）"));
       return}
      one(i+1)})}
    one(0)};
__fsL103532.verify=function verify(){return __fsd103538(__fsL103532,this,arguments)};
}
function __fsc103546(__fsL103532){
__fsL103532.j=(segJsonOk(__fsL103532.res));
if(!__fsL103532.res.readable){
    __fsL103532.__up.__up.fail(2,__fsL103532.res.error==="timeout"
     ?"登录请求超时，路由器没返回。检查账号密码、端口，或按下面手动步骤。"
     :"浏览器读不到路由器返回（跨域拦截）：请求可能已到路由器，但无法确认登录结果，"
      +"按失败处理，不假报成功。用本地版（http/file 打开本系统）再点一键，"
      +"或按下面手动步骤。");
    return {__r:1,v:undefined};}
if(!__fsL103532.j||__fsL103532.j.err){__fsL103532.__up.__up.fail(2,"登录失败："+(__fsL103532.j?__fsL103532.j.err:"无返回")
    +"。检查账号密码（要管理员账号），或按下面手动步骤。");return {__r:1,v:undefined};}
__fsL103532.__up.__up.setStep(2,"ok","爱快登录成功");
__fsL103532.segStep(0)
}
function __fsd103537(Lup,__this,__args,res){var __fsL103532={__up:Lup,__this:__this,__args:__args};__fsL103532.res=res;var __hs=[__fsc103544,__fsc103545,__fsc103546];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103532);if(__o&&__o.__r)return __o.v}}
function __fsp103536(__fsL103532){return (function (res){return __fsd103537(__fsL103532,this,arguments,res)})}
function __fsc103547(__fsL103532){
if(!__fsL103532.reachable){
   __fsL103532.__up.fail(1,"连不上路由器 "+__fsL103532.__up.cfg.ip+":"+__fsL103532.__up.cfg.port
    +"：检查路由器开机、IP/端口填对、这台电脑和路由器在同一局域网，"
    +"先在浏览器打开 "+__fsL103532.__up.base+" 能进后台再点一键。");
   return {__r:1,v:undefined};}
__fsL103532.__up.setStep(1,"ok","路由器管理口有响应");
__fsL103532.__up.setStep(2,"run","正在登录…");
if(__fsL103532.__up.cfg.brand==="华三H3C"){
   __fsL103532.__up.fail(2,"华三不能一键：没有统一的 Web 下发接口，配置要走 SSH/Console 命令行，"
    +"浏览器发不了 SSH。点下面「复制下发脚本」，粘贴到华三终端执行即完成划分，"
    +"步骤在手动说明里。");
   return {__r:1,v:undefined};}
if(__fsL103532.__up.cfg.brand==="TP-LINK商用"){
   segFetch(__fsL103532.__up.base+"/cgi-bin/luci/;stok=/login?form=login",
    "username="+encodeURIComponent(__fsL103532.__up.cfg.user)
    +"&password="+encodeURIComponent(__fsL103532.__up.cfg.pass)).then(function(res){
    if(!res.readable){
     __fsL103532.__up.fail(2,res.error==="timeout"
      ?"登录请求超时，路由器没返回。检查账号密码和端口，或按下面手动步骤。"
      :"浏览器读不到路由器返回（跨域拦截）：TP商用各型号/固件接口不统一，"
       +"无法确认登录和下发结果，按失败处理，不假报成功。按下面手动步骤，"
       +"或换爱快用本地版一键。");
     return}
    if(res.text.indexOf("stok")<0){
     __fsL103532.__up.fail(2,"没拿到 TP 路由器登录令牌（HTTP "+res.status
      +"）：账号密码不对，或这个型号/固件的接口和常见商用版不同，不能一键。"
      +"按下面手动步骤。");
     return}
    __fsL103532.__up.setStep(2,"ok","已登录拿到令牌");
    __fsL103532.__up.setStep(3,"run","");
    __fsL103532.__up.fail(3,"TP商用各型号下发 VLAN/DHCP 的接口不统一，这个型号无法确认下发结果，"
     +"为不假报成功，停在这里。按下面手动步骤在后台建三个VLAN，参数都列好了。")});
   return {__r:1,v:undefined};}
void((segFetch(__fsL103532.__up.base+"/Action/login",JSON.stringify({
   username:__fsL103532.__up.cfg.user,passwd:md5hex(__fsL103532.__up.cfg.pass+"salt_11"),
   pass:btoa(__fsL103532.__up.cfg.pass),remember_password:""}))).then(__fsp103536(__fsL103532)));
}
function __fsd103535(Lup,__this,__args,reachable){var __fsL103532={__up:Lup,__this:__this,__args:__args};__fsL103532.reachable=reachable;var __hs=[__fsc103547];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103532);if(__o&&__o.__r)return __o.v}}
function __fsp103534(__fsL103532){return (function (reachable){return __fsd103535(__fsL103532,this,arguments,reachable)})}
function __fsc103548(__fsL103532){
__fsL103532.labels=(["校验品牌 / IP / 账号",
  "连接路由器管理口 "+__fsL103532.cfg.proto+"://"+__fsL103532.cfg.ip+":"+__fsL103532.cfg.port,
  "登录路由器（"+__fsL103532.cfg.brand+"接口）",
  "下发 VLAN10 店面 192.168.10.0/24 + DHCP + DNS",
  "下发 VLAN20 客人 192.168.20.0/24 + DHCP + DNS",
  "下发 VLAN30 监控 192.168.30.0/24 + DHCP + DNS",
  "下发客人隔离防火墙（客人禁访店面 / 监控）",
  "保存配置并查询验证三个 VLAN"]);
window._segJob={running:true,brand:__fsL103532.cfg.brand,result:"",reason:"",
  steps:__fsL103532.labels.map(function(l){return{label:l,status:"wait",detail:""}})};
render();
__fsL103532.card=(document.getElementById("segCard"));
if(__fsL103532.card)__fsL103532.card.scrollIntoView({block:"start"});
__fsL103532.base=(__fsL103532.cfg.proto+"://"+__fsL103532.cfg.ip+":"+__fsL103532.cfg.port);
__fsL103532.dns=({primary:__fsL103532.cfg.dns1||"223.5.5.5",secondary:__fsL103532.cfg.dns2||"223.6.6.6"});
__fsL103532.setStep(0,"run","");
if(__fsL103532.cfg.brand==="其它"){
  __fsL103532.fail(0,"其它/家用路由器不能一键：没有多VLAN、多DHCP池、网段隔离防火墙接口，"
   +"系统发不了。按下面手动说明开访客WiFi，或换爱快/TP-LINK商用/华三企业路由再一键。");
  return {__r:1,v:undefined};}
__fsL103532.setStep(0,"ok",__fsL103532.cfg.brand+" · "+__fsL103532.cfg.ip+":"+__fsL103532.cfg.port+" · 账号 "+__fsL103532.cfg.user);
__fsL103532.setStep(1,"run","正在连路由器…");
if(lanBlocked(__fsL103532.base+"/")){
  __fsL103532.fail(1,"当前是 https 页面，浏览器拦截向局域网 http 路由器发请求（混合内容），"
   +"下发不了。用本地版（http 或 file 打开本系统）再点一键；路由器若开了 https 管理，"
   +"可把协议改 https、端口改 443 再试（自签证书仍可能被浏览器拦）。或按下面手动步骤。");
  return {__r:1,v:undefined};}
void((segProbe(__fsL103532.base+"/")).then(__fsp103534(__fsL103532)));
}
function segRun(cfg){var __fsL103532={__this:this,__args:arguments};__fsL103532.cfg=cfg;var __hs=[__fsc103533,__fsc103548];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103532);if(__o&&__o.__r)return __o.v}}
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
