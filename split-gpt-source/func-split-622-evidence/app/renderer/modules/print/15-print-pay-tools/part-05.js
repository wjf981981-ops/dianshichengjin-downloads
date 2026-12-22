/* split-deep2: modules/print/15-print-pay-tools.js 第3061-3549行 (part 5/5), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsp105152(__fsL105137){return ('<h3>点菜宝</h3>'
  +'<p class="muted">市面上点菜宝分三种接法：安卓点菜宝连店内 WiFi 直接用本系统服务员点餐；'
  +'品牌点菜宝走品牌云接口，在下面选品牌填开通资料；老式 RF433 点菜宝走基站，在基站设置里填串口或 IP。</p>'
  +'<div class="row" style="margin-bottom:14px"><button class="btn pri big" data-act="go" data-v="waiter">打开服务员点餐（点菜宝用）</button></div>'
  +'<h3 style="margin-top:6px">基站设置</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>基站类型</span><select id="db-base-type" aria-label="基站类型">'
  +[["wifi","WiFi 无线基站（AP）"],["lan","网口基站"],["rf433","RF433 基站（串口）"],["bt","蓝牙基站"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(__fsL105137.b.type===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>WiFi 名称（SSID）</span><input id="db-base-ssid" value="'+esc(__fsL105137.b.ssid||"")+'" placeholder="店内 WiFi 名称" aria-label="基站WiFi名称"></label>'
  +'<label class="f"><span>基站 IP</span><input id="db-base-ip" value="'+esc(__fsL105137.b.ip||"")+'" placeholder="192.168.1.10" aria-label="基站IP"></label>'
  +'<label class="f"><span>端口</span><input id="db-base-port" type="number" value="'+(__fsL105137.b.port||8899)+'" aria-label="基站端口"></label>'
  +'<label class="f"><span>频道 / 信道</span><select id="db-base-channel" aria-label="基站频道">'
  +["1","2","3","4","5","6","7","8","9","10","11","自动"].map(function(c){
    return '<option'+(String(__fsL105137.b.channel)===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>串口</span><select id="db-base-com" aria-label="基站串口">'
  +["COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8"].map(function(c){
    return '<option'+(__fsL105137.b.com===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>波特率</span><select id="db-base-baud" aria-label="基站波特率">'
  +["4800","9600","19200","38400","57600","115200"].map(function(c){
    return '<option'+(String(__fsL105137.b.baud)===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>发射功率</span><select id="db-base-power" aria-label="基站功率">'
  +["低","中","高"].map(function(c){
    return '<option'+(__fsL105137.b.power===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="db-base-save">保存基站设置</button>'
  +'<button class="btn big" data-act="db-base-test">测试基站连接</button>'
  +'<span class="muted" id="db-base-msg">'+esc(window._dbBaseMsg||"")+"</span></div>"
  +'<h3 style="margin-top:22px">品牌对接</h3>'
  +'<div class="row" style="flex-wrap:wrap;margin-bottom:12px">'
  +DB_BRANDS.map(function(x){
    var on=__fsL105137.d.brands[x[0]]&&(__fsL105137.d.brands[x[0]].storeId||__fsL105137.d.brands[x[0]].appId);
    return '<button class="btn'+(dbBrandSel===x[0]?" pri":"")+'" data-act="db-brand-pick" data-v="'+x[0]+'">'
     +esc(x[1])+(on?" · 已配置":"")+"</button>"}).join("")
  +'</div>'
  +'<div class="card" style="margin:0"><b style="font-size:16px">'+esc(__fsL105137.brand[1])+"</b>"
  +'<p class="muted" style="margin:8px 0">'+esc(__fsL105137.brand[2])+"。"+esc(__fsL105137.brand[3])+"。</p>"
  +'<div class="cols">'
  +'<label class="f"><span>门店ID</span><input id="db-brand-store" value="'+esc(__fsL105137.cfg.storeId||"")+'" placeholder="品牌给的门店ID" aria-label="点菜宝门店ID"></label>'
  +'<label class="f"><span>AppID / 账号</span><input id="db-brand-app" value="'+esc(__fsL105137.cfg.appId||"")+'" placeholder="品牌给的 AppID 或账号" aria-label="点菜宝AppID"></label>'
  +'<label class="f"><span>密钥 / 密码</span><input id="db-brand-key" type="password" value="'+esc(__fsL105137.cfg.key||"")+'" placeholder="品牌给的密钥" aria-label="点菜宝密钥"></label>'
  +'<label class="f"><span>服务器地址</span><input id="db-brand-server" value="'+esc(__fsL105137.cfg.server||"")+'" placeholder="品牌接口地址或收银台局域网地址" aria-label="点菜宝服务器地址"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="db-brand-save">保存对接配置</button>'
  +'<span class="muted">'+((__fsL105137.cfg.storeId||__fsL105137.cfg.appId)?"已配置，保存后按品牌接口同步订单":"还没配置，填开通资料后保存")+"</span></div></div>"
  +'<h3 style="margin-top:22px">协议对接（各品牌基本通用）</h3>'
  +'<p class="muted">点菜宝协议市面上基本就四类，命令都差不多：开台、点菜、加菜、退菜、催菜、结账、叫服务员。'
  +'老式走 RF433/串口帧，安卓走 WiFi 的 TCP JSON 或 HTTP 接口。下面能生成和解析报文，拿真机发一帧贴进来就能验。</p>'
  +'<div class="cols">'
  +'<label class="f"><span>协议类型</span><select id="db-proto" aria-label="点菜宝协议">'
  +'<option value="rf433">RF433 / 串口帧（AA55）</option>'
  +'<option value="tcp">WiFi TCP JSON</option>'
  +'<option value="http">HTTP 接口</option></select></label>'
  +'<label class="f"><span>校验方式</span><select id="db-chk" aria-label="点菜宝校验">'
  +'<option value="xor">异或校验</option><option value="sum">累加校验</option></select></label>'
  +'<label class="f"><span>设备号</span><input id="db-devnum" type="number" value="1" min="1" max="255" aria-label="点菜宝设备号"></label>'
  +'<label class="f"><span>命令</span><select id="db-cmd" aria-label="点菜宝命令">'
  +DB_CMDS.map(function(c){return '<option value="'+c[0]+'">'+c[0]+" "+c[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>数据（十六进制，如桌号人数 01 04）</span><input id="db-data" value="01 04" aria-label="点菜宝数据"></label>'
  +'</div>'
  +'<div class="row"><button class="btn pri" data-act="db-frame-build">生成报文</button>'
  +'<button class="btn" data-act="db-json-build">生成点菜 JSON</button></div>'
  +'<label class="f" style="margin-top:12px"><span>报文（可粘贴真机发来的帧解析）</span>'
  +'<textarea id="db-frame" rows="4" aria-label="点菜宝报文" placeholder="AA 55 …">'+esc(window._dbFrame||"")+"</textarea></label>"
  +'<div class="row"><button class="btn pri" data-act="db-frame-parse">解析报文</button>'
  +'<span class="muted" id="db-frame-msg">')}
function __fsp105153(__fsL105137){return (esc(window._dbFrameMsg||""))}
function __fsp105151(__fsL105137){return ((__fsp105152(__fsL105137) + __fsp105153(__fsL105137)))}
function __fsp105150(__fsL105137){return ((__fsp105151(__fsL105137) + ("</span></div>")))}
function __fsp105149(__fsL105137){return ((__fsp105150(__fsL105137) + ('<p class="muted" style="margin-top:10px">命令表：')))}
function __fsp105148(__fsL105137){return ((__fsp105149(__fsL105137) + (DB_CMDS.map(function(c){return c[0]+" "+c[1]}).join(" · "))))}
function __fsp105147(__fsL105137){return ((__fsp105148(__fsL105137) + ('。HTTP 接口：POST /api/order，报文 {cmd:"order",table:"A1",waiter:"小王",items:[{dish:"回锅肉",qty:1}]}，')))}
function __fsp105146(__fsL105137){return ((__fsp105147(__fsL105137) + ('开台 cmd=open、加菜 cmd=add、退菜 cmd=return、催菜 cmd=urge、结账 cmd=pay、叫服务员 cmd=call。</p>')))}
function __fsp105145(__fsL105137){return ((__fsp105146(__fsL105137) + ('<h3 style="margin-top:22px">我的点菜宝</h3>')))}
function __fsp105154(__fsL105137){return (__fsL105137.d.devices.length?__fsL105137.d.devices.map(function(dev){
     var bn=(DB_BRANDS.filter(function(x){return x[0]===dev.brand})[0]||[])[1]||dev.brand;
     return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
      +'<b>'+esc(dev.no)+'</b><span>'+esc(bn)+'</span>'
      +(dev.waiter?'<span class="muted">服务员 '+esc(dev.waiter)+"</span>":"")
      +'<span class="badge b-free">已登记</span><span class="grow"></span>'
      +'<button class="btn" data-act="go" data-v="waiter">点菜</button>'
      +'<button class="btn danger" data-act="db-dev-del" data-id="'+dev.id+'">删除</button></div>'}).join("")
   :'<p class="muted">还没有登记点菜宝，在下面加一台。</p>')}
function __fsp105144(__fsL105137){return ((__fsp105145(__fsL105137) + __fsp105154(__fsL105137)))}
function __fsp105143(__fsL105137){return ((__fsp105144(__fsL105137) + ('<div class="cols" style="margin-top:12px">')))}
function __fsp105142(__fsL105137){return ((__fsp105143(__fsL105137) + ('<label class="f"><span>点菜宝编号</span><input id="db-dev-no" placeholder="如 1号机" aria-label="点菜宝编号"></label>')))}
function __fsp105141(__fsL105137){return ((__fsp105142(__fsL105137) + ('<label class="f"><span>品牌</span><select id="db-dev-brand" aria-label="点菜宝品牌">')))}
function __fsp105140(__fsL105137){return ((__fsp105141(__fsL105137) + (DB_BRANDS.map(function(x){return '<option value="'+x[0]+'">'+esc(x[1])+"</option>"}).join(""))))}
function __fsp105139(__fsL105137){return ((__fsp105140(__fsL105137) + ('</select></label>')))}
function __fsp105138(__fsL105137){return ((__fsp105139(__fsL105137) + ('<label class="f"><span>服务员</span><input id="db-dev-waiter" placeholder="谁拿这台" aria-label="点菜宝服务员"></label></div>')))}
function __fsc105155(__fsL105137){
__fsL105137.d=(ensureDianbao());__fsL105137.b=(__fsL105137.d.base);
__fsL105137.brand=(DB_BRANDS.filter(function(x){return x[0]===dbBrandSel})[0]||DB_BRANDS[0]);
__fsL105137.cfg=(__fsL105137.d.brands[__fsL105137.brand[0]]||{});
__fsL105137.h=((__fsp105138(__fsL105137) + ('<div class="row"><button class="btn pri big" data-act="db-dev-add">添加点菜宝</button></div>')));
return {__r:1,v:(__fsL105137.h)};
}
function dianbaoHtml(){var __fsL105137={__this:this,__args:arguments};var __hs=[__fsc105155];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105137);if(__o&&__o.__r)return __o.v}}

function softCenterHtml(){
 var items=[
  ["酷狗音乐","店里放歌","open","https://www.kugou.com/download/","打开官网下载"],
  ["搜狗输入法","打字输入","open","https://pinyin.sogou.com/","打开官网下载"],
  ["向日葵远程","远程协助","open","https://sunlogin.oray.com/download","打开官网下载"],
  ["离线万能驱动包","打印机驱动不用联网预装","universal","","一键预装"],
  ["微信","微信电脑版","soft","wechat","一键下载安装"],
  ["谷歌浏览器","Chrome","soft","chrome","一键下载安装"],
  ["解压缩软件 7-Zip","免费，解 zip/rar/7z，已内置","soft","7zip","一键安装（内置）"],
  ["Office 办公（WPS 免费版）","Word/Excel 兼容，老版微软 Office 不免费，用免费 WPS","soft","wps","一键下载安装"]];
 return '<h3>软件中心</h3><p class="muted">点安装自动下载官网安装包并打开安装；标内置的不用联网。</p>'
  +items.map(function(it){
    var act=it[2]==="soft"?'data-act="soft-install" data-v="'+it[3]+'"'
      :it[2]==="universal"?'data-act="driver-universal"'
      :'data-act="driver-open" data-url="'+it[3]+'"';
    return '<div class="row" style="justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)">'
     +'<div><b style="font-size:17px">'+it[0]+'</b><div class="muted">'+it[1]+'</div></div>'
     +'<button class="btn pri big" '+act+'>'+it[4]+'</button></div>'}).join("")}
function toolDetailHtml(){
 return {receipt:receiptSettingsHtml,calc:calcHtml,shot:shotHtml,remote:remoteHtml,ime:imeHtml,zip:zipHtml,
  ip:ipHtml,chrome:chromeHtml,music:musicHtml,wechat:wechatHtml,driver:driverHtml,
  net:netHtml,qrgen:qrGenHtml,barcode:barcodeHtml,note:noteHtml,links:linksHtml,
  sysinfo:sysInfoHtml,cache:cacheHtml,logexp:logExpHtml,weather:weatherHtml,dianbao:dianbaoHtml,softcenter:softCenterHtml}[toolSel]()
  ||calcHtml()}
/* 小票单据设置：放在打印页首，不在系统设置 */
var ticketEditType="bill";
function tf(id,label,val,type,opts){
 if(type==="sel")return '<label class="f"><span>'+label+'</span><select id="'+id+'" aria-label="'+label+'">'
  +opts.map(function(o){return '<option value="'+o[0]+'"'+(String(val)===String(o[0])?" selected":"")+">"+o[1]+"</option>"}).join("")
  +"</select></label>";
 return '<label class="f"><span>'+label+'</span><input id="'+id+'" aria-label="'+label
  +'" type="'+(type||"text")+'" value="'+esc(val==null?"":val)+'"></label>'}
function tsw(id,label,on){
 return '<label class="switch"><input type="checkbox" id="'+id+'"'+(on?" checked":"")+"> "+label+"</label>"}
function __fsc105157(__fsL105156){
__fsL105156.sec=function sec(title,sub,body,open){
  return '<details class="rcpt-sec"'+(open?" open":"")+'><summary>'+title
   +(sub?'<small>'+sub+"</small>":"")+"</summary>"
   +'<div class="rcpt-body">'+body+"</div></details>"};
__fsL105156.actions=function actions(){
  return '<div class="rcpt-actions"><button class="btn pri big" data-act="receipt-save">保存'
   +ticketLabel(__fsL105156.type)+'设置</button>'
   +'<button class="btn" data-act="receipt-preview">预览单据</button>'
   +'<button class="btn" data-act="ticket-test-print">测试打印</button>'
   +'<button class="btn" data-act="receipt-reset">恢复默认</button></div>'};
}
function __fsc105158(__fsL105156){
__fsL105156.cfg=(ensureReceiptCfg());__fsL105156.type=(ticketEditType);__fsL105156.tc=(ensureTicketCfg(__fsL105156.type));
__fsL105156.groups=([["前台","前台单据"],["厨房","后厨单据"],["标签","标签单据"]]);
__fsL105156.fieldGrp=({showStore:"店面",showLogo:"店面",showPhone:"店面",showAddr:"店面",showTail:"店面",
  showBillNo:"单据",showSeq:"单据",showTable:"单据",showPeople:"单据",showTime:"单据",
  showOpenedAt:"单据",showWaiter:"单据",showCashier:"单据",showStation:"单据",showReprintMark:"单据",
  showUnitPrice:"菜品",showQty:"菜品",showAmount:"菜品",showNote:"菜品",showTaste:"菜品",showWeight:"菜品",
  showMember:"会员",showPoints:"会员",showBalance:"会员"});
__fsL105156.storeBody=('<div class="param-grid">'
  +tf("rp-name","店名",S.store.name)+tf("rp-phone","联系电话",S.store.phone)
  +tf("rp-addr","店铺地址",S.store.address)
  +'<label class="f"><span>系统维护联系方式（总部维护，商家不可改）</span><input id="rp-maint" disabled style="opacity:.55;background:#eee" value="'+esc(hqContact().maint||("维护电话 "+hqContact().phone))+'"></label>' 
  +'</div><div class="row" style="margin-top:12px">'
  +'<label class="btn">上传店标<input type="file" id="rp-logo" accept="image/*" style="display:none"></label>'
  +(safeQr(S.store.logo)?'<img loading="lazy" decoding="async" src="'+esc(safeQr(S.store.logo))+'" alt="店铺店标" style="width:44px;height:44px;object-fit:contain;border-radius:10px"><button class="btn" data-act="rp-logo-clear">去掉店标</button>':"")
  +'<label class="btn">上传二维码<input type="file" id="rp-qr" accept="image/*" style="display:none"></label>'
  +(safeQr(S.store.qr)?'<img loading="lazy" decoding="async" src="'+esc(safeQr(S.store.qr))+'" alt="单据二维码" style="width:44px;height:44px;object-fit:contain;border-radius:10px"><button class="btn" data-act="rp-qr-clear">改回自动生成</button>':"")
  +"</div>");
__fsL105156.layoutBody=('<div class="param-grid">'
  +tf("tk-paper","纸宽",__fsL105156.tc.paper,"sel",[["80","80mm"],["58","58mm"]])
  +tf("tk-font","正文字号",__fsL105156.tc.font,"sel",[12,13,14,15,16,18,20].map(function(n){return[n,n+"px"]}))
  +tf("tk-title-font","标题字号",__fsL105156.tc.titleFont,"sel",[16,18,20,22,24,28].map(function(n){return[n,n+"px"]}))
  +tf("tk-line-height","行距",__fsL105156.tc.lineHeight,"number")
  +tf("tk-margin","边距（mm）",__fsL105156.tc.marginMm,"number")
  +tf("tk-align","对齐",__fsL105156.tc.align,"sel",[["left","左对齐"],["center","居中"]])
  +tf("tk-separator","分隔线",__fsL105156.tc.separator,"sel",[["-","虚线 -"],["=","双线 ="],["*","星线 *"],["·","点线 ·"],["none","无分隔线"]])
  +tf("tk-lang","语言",__fsL105156.tc.lang,"sel",[["zh","中文"],["zh-en","中英双语标题"]])
  +'</div><div class="param-sec">菜品排列</div><div class="param-grid">'
  +tf("tk-sort","菜品排序",__fsL105156.tc.sortItems,"sel",[["order","下单顺序"],["cat","按分类"],["price","按价格"]])
  +tf("tk-merge-mode","相同菜品",__fsL105156.tc.mergeSame?"merge":"split","sel",
    [["merge","合并成一行"],["split","逐行分开"]])
  +tf("tk-field-order","版块顺序",__fsL105156.tc.fieldOrder,"sel",
    [["head,items,fees,discount,pay,member,foot","标准顺序"],
     ["head,member,items,fees,discount,pay,foot","会员在菜品前"],
     ["head,items,discount,fees,pay,member,foot","优惠在费用前"],
     ["head,items,fees,discount,member,pay,foot","会员在支付前"]])
  +'</div><div class="param-switches">'
  +tsw("tk-bold-title","标题加粗",__fsL105156.tc.boldTitle)+tsw("tk-bold-amount","金额加粗",__fsL105156.tc.boldAmount)
  +tsw("tk-hide-returned","隐藏已退菜",__fsL105156.tc.hideReturned)
  +tsw("tk-hide-gift-price","赠菜不显价",__fsL105156.tc.hideGiftPrice)+"</div>");
__fsL105156.titleBody=('<div class="param-grid">'
  +tf("tk-title","单据标题",__fsL105156.tc.titleCustom)
  +tf("tk-header","页眉文字",__fsL105156.tc.headerText)
  +tf("tk-footer","页脚文字",__fsL105156.tc.footerText)
  +tf("tk-ad","广告语",__fsL105156.tc.adText)
  +tf("tk-store-align","店名位置",__fsL105156.tc.storeAlign||"center","sel",[["left","靠左"],["center","居中"],["right","靠右"]])
  +tf("tk-title-align","单据名称位置",__fsL105156.tc.titleAlign||"center","sel",[["left","靠左"],["center","居中"],["right","靠右"]])
  +tf("tk-title-pos","店名/单据名顺序",__fsL105156.tc.titlePos||"afterStore","sel",[["afterStore","店名在上，单据名在下"],["top","单据名在上，店名在下"]])
  +"</div>");
__fsL105156.fieldBody=('<div class="rcpt-field-head"><span>显示字段</span><span>字号</span><span>显示内容</span><span>排序</span></div>'
  +'<div class="rcpt-fields">'
  +ticketFieldSeq(__fsL105156.tc).map(function(key){
    var label=(TICKET_FIELDS.filter(function(x){return x[0]===key})[0]||[])[1]||key;
    var fc=ticketFieldCfg(__fsL105156.tc,key);
    return '<div class="rcpt-field-row">'
     +'<span>'+tsw("tk-"+key,label,__fsL105156.tc[key])
     +'<span class="rcpt-grp">'+(__fsL105156.fieldGrp[key]||"金额")+"</span></span>"
     +'<select id="tkf-size-'+key+'" aria-label="'+label+'字号">'
     +[0,12,14,16,18,20,24,28,32].map(function(n){
       return '<option value="'+n+'"'+(fc.size===n?" selected":"")+">"
        +(n?n+"px":"跟随正文")+"</option>"}).join("")
     +"</select>"
     +'<input type="text" id="tkf-text-'+key+'" aria-label="'+label+'内容" placeholder="留空用默认" value="'+esc(fc.text)+'">'
     +'<span class="rcpt-move"><button class="btn" data-act="ticket-field-up" data-v="'+key+'" aria-label="'+label+'上移">↑</button>'
     +'<button class="btn" data-act="ticket-field-down" data-v="'+key+'" aria-label="'+label+'下移">↓</button></span>'
     +"</div>"}).join("")
  +"</div>");
__fsL105156.qrBody=('<div class="param-switches">'
  +tsw("tk-showQr","显示二维码",__fsL105156.tc.showQr)+tsw("tk-showBarcode","显示条码（单号）",__fsL105156.tc.showBarcode)
  +'</div><div class="param-grid">'
  +tf("tk-qr-size","二维码大小（px）",__fsL105156.tc.qrSize,"number")
  +tf("tk-logo-size","店标大小（px）",__fsL105156.tc.logoSize,"number")
  +tf("tk-qr-pos","二维码位置",__fsL105156.tc.qrPos,"sel",[["foot","尾部"],["head","头部"]])
  +"</div>");
__fsL105156.stationOpts=([["","不指定"],["前台","前台"],["厨房","厨房"],["凉菜","凉菜"],["吧台","吧台"],["面点","面点"],["烧烤","烧烤"],["酒水","酒水"]]);
if(__fsL105156.tc.station&&!__fsL105156.stationOpts.some(function(o){return o[0]===__fsL105156.tc.station}))
  __fsL105156.stationOpts.push([__fsL105156.tc.station,__fsL105156.tc.station]);
}
function __fsc105159(__fsL105156){
__fsL105156.printBody=('<div class="param-switches">'
  +tsw("tk-enabled","启用这张单据",__fsL105156.tc.enabled)
  +tsw("tk-auto","自动打印",__fsL105156.tc.autoPrint)
  +tsw("tk-one-dish","一菜一纸",__fsL105156.tc.oneDishPerPaper)
  +tsw("tk-move-items","转台合台展示菜品",__fsL105156.tc.moveShowItems!==false)
  +tsw("tk-drawer","打印后弹钱箱",__fsL105156.tc.drawer)
  +'</div><div class="param-grid">'
  +tf("tk-printer-kind","打印机类别",__fsL105156.tc.printerKind,"sel",
    [["前台","前台"],["厨房","厨房"],["凉菜","凉菜"],["吧台","吧台"],["标签","标签"],["跟随","跟随下单区域"]])
  +'<label class="f"><span>指定打印机</span>'
  +'<select id="tk-printer-id" aria-label="指定打印机">'
  +'<option value="">按类别自动选</option>'
  +S.printers.map(function(pr){
    return '<option value="'+pr.id+'"'+(__fsL105156.tc.printerId===pr.id?" selected":"")
     +">"+esc((pr.code?pr.code+" ":"")+pr.name)+"</option>"}).join("")
  +"</select></label>"
  +tf("tk-station","档口",__fsL105156.tc.station,"sel",__fsL105156.stationOpts)
  +tf("tk-copies","打印份数",__fsL105156.tc.copies,"number")
  +tf("tk-cut","切纸",__fsL105156.tc.cut,"sel",[["full","全切"],["partial","半切"],["none","不切纸"]])
  +tf("tk-feed","走纸行数",__fsL105156.tc.feedLines,"number")
  +tf("tk-beep","蜂鸣次数",__fsL105156.tc.beepTimes,"number")
  +tf("tk-delay","延迟打印（秒）",__fsL105156.tc.delaySec,"number")
  +"</div>");
__fsL105156.h=('<div class="card" id="receiptCard">'
  +'<h3>单据编辑 · '+ticketLabel(__fsL105156.type)+'</h3>'
  +'<div class="rcpt-head"><span class="sp"></span>'+__fsL105156.actions()+"</div>"
  +'<div class="rcpt-groups">'
  +__fsL105156.groups.map(function(g){
    return '<div class="rcpt-group"><span>'+g[1]+'</span>'
     +'<div class="ticket-tabs" role="group" aria-label="'+g[1]+'">'
     +TICKET_TYPES.filter(function(x){return x[2]===g[0]}).map(function(x){
       return '<button data-act="ticket-tab" data-v="'+x[0]+'" class="'+(__fsL105156.type===x[0]?"on":"")+'">'+x[1]+"</button>"}).join("")
     +"</div></div>"}).join("")
  +"</div>"
  +'<div class="rcpt-layout"><div class="rcpt-main">'
  +__fsL105156.sec("店面信息","所有单据共用",__fsL105156.storeBody)
  +__fsL105156.sec("纸张版式",__fsL105156.tc.paper+"mm · 正文"+__fsL105156.tc.font+"px",__fsL105156.layoutBody)
  +__fsL105156.sec("标题 · 页眉页脚","",__fsL105156.titleBody)
  +__fsL105156.sec("字段设置","显示 · 字号 · 内容 · 排序",__fsL105156.fieldBody)
  +__fsL105156.sec("二维码 · 条码","",__fsL105156.qrBody)
  +__fsL105156.sec("打印动作",__fsL105156.tc.copies+"份 · "+__fsL105156.tc.printerKind,__fsL105156.printBody)
  +__fsL105156.actions()
  +'</div><div class="rcpt-preview"><h4>预览 · '+ticketLabel(__fsL105156.type)+"</h4>"
  +receiptHtml(ticketSampleText(__fsL105156.type),__fsL105156.type)
  +"</div></div></div>");
return {__r:1,v:(__fsL105156.h)};
}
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
