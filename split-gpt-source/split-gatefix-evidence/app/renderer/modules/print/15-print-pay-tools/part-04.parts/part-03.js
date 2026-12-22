function wxQuery(city){
 if(wxBusy)return;
 city=(city||"").trim()||"鞍山";
 S.settings.weatherCity=city;flushSave();
 wxBusy=true;wxErr="";render();
 /* 同名小地方很多（如鞍山在重庆也有村）：取人口最多的；都没有人口数据时加「市」再查一次 */
 var geo=function(name){
  return fetch("https://geocoding-api.open-meteo.com/v1/search?name="
   +encodeURIComponent(name)+"&count=10&language=zh&format=json")
  .then(function(r){return r.json()})
  .then(function(g){
   var rs=(g.results||[]).filter(function(x){return x.country_code==="CN"});
   if(!rs.length)rs=g.results||[];
   rs.sort(function(a,b){return (b.population||0)-(a.population||0)});
   return rs[0]||null})};
 geo(city).then(function(p){
  if(p&&p.population)return p;
  if(/市$/.test(city))return p;
  return geo(city+"市").then(function(p2){return p2||p})})
 .then(function(p){
  if(!p)throw new Error("没找到「"+city+"」，换个城市名试试，如 鞍山");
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
  if(view==="tools"&&toolSel==="weather")render()})
 .catch(function(e){wxBusy=false;
  wxErr=(e&&e.message&&e.message.indexOf("没找到")===0)?e.message
   :"天气没查到（网络不通或服务忙），稍后再试，或点上面中国天气网看";
  if(view==="tools"&&toolSel==="weather")render()})}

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
